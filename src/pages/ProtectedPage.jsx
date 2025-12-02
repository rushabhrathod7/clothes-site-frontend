import React from "react";

export default function ProtectedPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <h1 className="text-4xl font-bold text-green-600">Protected Content</h1>
      <p className="text-lg text-gray-700 mt-2">
        You are successfully logged in!
      </p>
    </div>
  );
}
