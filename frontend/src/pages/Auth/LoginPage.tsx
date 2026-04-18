import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout } from '../../components/common/AuthLayout';
import { Input, FormField, Label } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { ErrorModal } from '../../components/common/ErrorModal';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch('http://localhost:5005/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (data.error) {
        setError(data.error);
        return;
      }

      login(data.token);
      navigate('/dashboard');
    } catch {
      setError('Network error, please try again later.');
    }
  };

  return (
    <AuthLayout title="Login to Presto">
      <form onSubmit={handleSubmit}>
        <FormField>
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </FormField>
        <FormField>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </FormField>
        <Button type="submit" style={{ width: '100%' }}>Login</Button>
      </form>
      <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.875rem' }}>
        Don&apos;t have an account? <Link to="/register">Register here</Link>
      </div>
      <ErrorModal message={error} onClose={() => setError('')} />
    </AuthLayout>
  );
};
