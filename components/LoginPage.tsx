
import React, { useState } from 'react';
import Button from './ui/Button';
import Card from './ui/Card';
import Input from './ui/Input';
import Spinner from './ui/Spinner';

interface LoginPageProps {
    onLoginSuccess: (email: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Basic validation
        if (!email.trim()) {
            setError('Please enter your email address.');
            return;
        }
        if (!password.trim()) {
            setError('Please enter your password.');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError('Please enter a valid email address.');
            return;
        }

        setLoading(true);

        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            onLoginSuccess(email);
        }, 1000);
    };

    return (
        <div className="min-h-screen bg-black text-neutral-200 font-sans flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo and Title */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-purple-500" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2zm0 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm-2.5 5.5l5 3-5 3v-6z" />
                        </svg>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold mb-2">
                        Welcome to <span className="gradient-text">AI Gameplay Highlights</span>
                    </h1>
                    <p className="text-neutral-400">Sign in to turn your gameplay into viral content</p>
                </div>

                {/* Login Card */}
                <Card className="p-6 md:p-8">
                    <form onSubmit={handleLogin} className="space-y-6">
                        <Input
                            type="email"
                            label="Email Address"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />

                        <Input
                            type="password"
                            label="Password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/50 rounded-md p-3">
                                <p className="text-red-400 text-sm">{error}</p>
                            </div>
                        )}

                        <Button type="submit" disabled={loading} className="w-full">
                            {loading ? (
                                <>
                                    <Spinner />
                                    Signing in...
                                </>
                            ) : (
                                'Sign In'
                            )}
                        </Button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-neutral-700"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-neutral-900 text-neutral-500">or</span>
                        </div>
                    </div>

                    {/* Sign Up Link */}
                    <div className="text-center">
                        <p className="text-sm text-neutral-400">
                            Don't have an account?{' '}
                            <a href="#" className="text-purple-500 hover:text-purple-400 font-semibold transition-colors">
                                Sign up
                            </a>
                        </p>
                    </div>
                </Card>

                {/* Footer */}
                <p className="text-center text-neutral-500 text-xs mt-6">
                    By signing in, you agree to our Terms of Service and Privacy Policy
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
