import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { supabase } from './supabaseClient';
import { useNavigate } from 'react-router-dom';

const { Title } = Typography;

const SignUpPage = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignUp = async (values) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
      });

      if (error) throw error;
      
      message.success('Registration successful! Please check your email for verification.');
      navigate('/');
    } catch (error) {
      message.error(error.message || 'Failed to sign up');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900">
      <Card className="w-full max-w-md shadow-2xl border-none" style={{ background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(10px)' }}>
        <div className="text-center mb-8">
          <Title level={2} className="m-0 text-slate-800">Create Account</Title>
          <p className="text-slate-500 mt-2">Join us today</p>
        </div>
        
        <Form
          name="signup"
          layout="vertical"
          onFinish={handleSignUp}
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
            rules={[{ required: true, message: 'Please input your Password!' }, { min: 6, message: 'Password must be at least 6 characters' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Password" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" className="w-full h-12 bg-green-600 hover:bg-green-700 border-none" loading={loading}>
              Sign Up
            </Button>
          </Form.Item>
          
          <div className="text-center text-slate-500 text-sm">
            Already have an account? <span className="text-blue-600 cursor-pointer hover:underline" onClick={() => navigate('/')}>Log in</span>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default SignUpPage;
