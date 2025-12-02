import React from "react";
import { SignIn } from "@clerk/clerk-react";

const SignInPage = () => (
  <div className="flex items-center justify-center min-h-screen">
    <SignIn path="/sign-in" routing="path" />
  </div>
);

export default SignInPage;
