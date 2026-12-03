import contextlib
import importlib.util
import io
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

SOURCE = Path(__file__).resolve().parents[1] / "deployment/build-with-runtime-env.py"
spec = importlib.util.spec_from_file_location("idp_runtime_build", SOURCE)
helper = importlib.util.module_from_spec(spec)
spec.loader.exec_module(helper)


class RuntimeBuildEnvironmentTests(unittest.TestCase):
    def test_environment_values_are_decoded_without_truncating_equals(self):
        self.assertEqual(helper.decode_environment(b"DATABASE_URL=fixture?a=b\0STRIPE_SECRET_KEY=fixture-secret\0"), {
            "DATABASE_URL": "fixture?a=b", "STRIPE_SECRET_KEY": "fixture-secret",
        })

    def test_only_idp_app_values_are_copied_and_shell_credentials_are_not_mixed_in(self):
        environment = helper.make_build_environment(
            {"PATH": "/usr/bin", "HOME": "/root", "DATABASE_URL": "other-project", "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY": "other-project", "NEXT_PHASE": "runtime"},
            {"DATABASE_URL": "idp-database", "STRIPE_SECRET_KEY": "idp-secret", "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY": "idp-public", "NEXT_PRIVATE_WORKER": "1", "PORT": "7000", "PATH": "/runtime/bin"},
            {"DATABASE_URL", "STRIPE_SECRET_KEY", "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"},
        )
        self.assertEqual(environment["DATABASE_URL"], "idp-database")
        self.assertEqual(environment["NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"], "idp-public")
        self.assertEqual(environment["PATH"], "/usr/bin")
        self.assertEqual(environment["NODE_ENV"], "production")
        self.assertNotIn("PORT", environment)
        self.assertNotIn("NEXT_PRIVATE_WORKER", environment)
        self.assertNotIn("NEXT_PHASE", environment)

    def test_missing_runtime_key_is_not_replaced_by_another_project_shell_key(self):
        environment = helper.make_build_environment({"STRIPE_SECRET_KEY": "other-project"}, {}, set(helper.REQUIRED))
        self.assertNotIn("STRIPE_SECRET_KEY", environment)

    def test_scanner_ignores_other_projects_and_build_processes(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            app = (root / "idp").resolve()
            app.mkdir()
            for pid, command in [("10", b"next-server\0"), ("20", b"next-server\0"), ("30", b"npm run build\0")]:
                process = root / pid
                process.mkdir()
                (process / "cmdline").write_bytes(command)
                (process / "environ").write_bytes(b"DATABASE_URL=idp-fixture\0")
            with patch.object(helper.os, "readlink", side_effect=lambda path: str(app if Path(path).parent.name != "20" else root / "bpma")):
                candidates = helper.runtime_candidates(app, root)
            self.assertEqual([pid for pid, _ in candidates], [10])

    def test_missing_configuration_stops_without_starting_build_or_printing_secret_values(self):
        capture = io.StringIO()
        with patch.object(helper, "runtime_candidates", return_value=[(123, {"DATABASE_URL": "never-print-this-private-value"})]), patch.object(helper.subprocess, "run") as run, contextlib.redirect_stdout(capture):
            self.assertEqual(helper.main(), 2)
        run.assert_not_called()
        self.assertIn("DATABASE_URL: SET", capture.getvalue())
        self.assertIn("STRIPE_SECRET_KEY: MISSING", capture.getvalue())
        self.assertNotIn("never-print-this-private-value", capture.getvalue())

    def test_successful_build_receives_runtime_keys_without_persisting_or_printing_them(self):
        runtime = {key: "private-fixture-value" for key in helper.REQUIRED}
        capture = io.StringIO()
        with patch.object(helper, "runtime_candidates", return_value=[(123, runtime)]), patch.object(helper.shutil, "which", return_value="/usr/bin/npm"), patch.object(helper.subprocess, "run") as run, contextlib.redirect_stdout(capture):
            run.return_value.returncode = 0
            self.assertEqual(helper.main(), 0)
        self.assertEqual(run.call_args.args[0], ["/usr/bin/npm", "run", "build"])
        self.assertEqual(run.call_args.kwargs["env"]["DATABASE_URL"], "private-fixture-value")
        self.assertNotIn("private-fixture-value", capture.getvalue())
        self.assertIn("BUILD SUCCEEDED", capture.getvalue())


if __name__ == "__main__":
    unittest.main()
