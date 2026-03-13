import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { supabase } from './supabaseClient';
import { useNavigate } from 'react-router-dom';

const { Title } = Typography;

const LoginPage = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (values) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error) throw error;
      
      message.success('Logged in successfully!');
      onLogin(data.user);
      navigate('/todo');
    } catch (error) {
      message.error(error.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    // This is a simple implementation, usually you'd have a separate form
    message.info('Registration usually requires a separate form. Using current credentials to attempt sign up...');
    // Add logic if needed
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900">
      <Card className="w-full max-w-md shadow-2xl border-none" style={{ background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(10px)' }}>
        <div className="text-center mb-8">
          <Title level={2} className="m-0 text-slate-800">Welcome Back</Title>
          <p className="text-slate-500 mt-2">Login to manage your tasks</p>
        </div>
        
        <Form
          name="login"
          layout="vertical"
          onFinish={handleLogin}
          size="large"
        >
          <Form.Item
            name="email"
            rules={[{ required: true, message: 'Please input your Email!' }, { type: 'email', message: 'Invalid email' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Email" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Please input your Password!' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Password" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" className="w-full h-12 bg-blue-600 hover:bg-blue-700" loading={loading}>
              Log in
            </Button>
          </Form.Item>
          
          <div className="text-center text-slate-500 text-sm">
            Don't have an account? <span className="text-blue-600 cursor-pointer hover:underline" onClick={() => navigate('/signup')}>Sign up</span>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;
