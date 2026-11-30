import importlib.util
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace

spec = importlib.util.spec_from_file_location('idp_proxy_fix', Path(__file__).resolve().parents[1] / 'deployment/disable-idp-proxy-cache.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
SOURCE = '''#PROXY-START/
location /
{
    proxy_pass http://127.0.0.1:3002;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    if ( $uri ~* "\\.(gif|png|jpg|css|js|woff|woff2)$" )
    {
        expires 1m;
    }
}
#PROXY-END/
'''


class ProxyCacheFixTests(unittest.TestCase):
    def test_only_cache_directives_are_added_and_repeated_runs_do_nothing(self):
        updated = module.render_config(SOURCE)
        for directive in ['proxy_cache off;', 'proxy_no_cache 1;', 'proxy_cache_bypass 1;']:
            self.assertEqual(updated.count(directive), 1)
        self.assertIn('proxy_set_header Host $host;', updated)
        self.assertIn('expires 1m;', updated)
        self.assertEqual(module.render_config(updated), updated)
        with self.assertRaises(ValueError):
            module.render_config(SOURCE.replace(':3002', ':3001'))
        with self.assertRaises(ValueError):
            module.render_config(SOURCE + '\nlocation /other { proxy_pass http://127.0.0.1:3001; }')

    def run_case(self, returncodes):
        calls = []
        def runner(command, **kwargs):
            calls.append(command[1:])
            return SimpleNamespace(returncode=returncodes[len(calls) - 1], stderr='fixture nginx output')
        return calls, runner

    def test_success_validates_backs_up_and_reloads_only_after_new_config_passes(self):
        with tempfile.TemporaryDirectory() as directory:
            config = Path(directory) / 'idp.conf'
            config.write_text(SOURCE)
            calls, runner = self.run_case([0, 0, 0])
            result = module.apply_fix(config, Path('/nginx'), runner)
            self.assertEqual(calls, [['-t'], ['-t'], ['-s', 'reload']])
            self.assertEqual(Path(result['backup']).read_text(), SOURCE)
            self.assertIn('proxy_cache off;', config.read_text())

    def test_failed_new_configuration_restores_original_without_reload(self):
        with tempfile.TemporaryDirectory() as directory:
            config = Path(directory) / 'idp.conf'
            config.write_text(SOURCE)
            calls, runner = self.run_case([0, 1])
            with self.assertRaisesRegex(RuntimeError, 'original file restored'):
                module.apply_fix(config, Path('/nginx'), runner)
            self.assertEqual(config.read_text(), SOURCE)
            self.assertEqual(calls, [['-t'], ['-t']])

    def test_failed_reload_restores_and_reloads_original(self):
        with tempfile.TemporaryDirectory() as directory:
            config = Path(directory) / 'idp.conf'
            config.write_text(SOURCE)
            calls, runner = self.run_case([0, 0, 1, 0, 0])
            with self.assertRaisesRegex(RuntimeError, 'original configuration file restored'):
                module.apply_fix(config, Path('/nginx'), runner)
            self.assertEqual(config.read_text(), SOURCE)
            self.assertEqual(calls[-2:], [['-t'], ['-s', 'reload']])

    def test_invalid_baseline_does_not_modify_or_back_up_files(self):
        with tempfile.TemporaryDirectory() as directory:
            config = Path(directory) / 'idp.conf'
            config.write_text(SOURCE)
            calls, runner = self.run_case([1])
            with self.assertRaisesRegex(RuntimeError, 'no files changed'):
                module.apply_fix(config, Path('/nginx'), runner)
            self.assertEqual(config.read_text(), SOURCE)
            self.assertEqual(len(list(Path(directory).iterdir())), 1)


if __name__ == '__main__':
    unittest.main()
