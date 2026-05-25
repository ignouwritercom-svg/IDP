import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-navy to-blue flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gold text-navy font-sora font-black text-lg mb-4">
            DIA
          </div>
          <h1 className="font-sora font-black text-white text-2xl">Create your account</h1>
          <p className="text-white/60 text-sm mt-2">Get your International Driving Permit online</p>
        </div>
        <SignUp />
      </div>
    </div>
  );
}
