import React from 'react'
import { Navigate, Route, Routes } from 'react-router'
import AuthMiddleware from './Middlewares/AuthMiddleware'
import AppLayout from './Layouts/AppLayout'
import LoginScreen from './screens/LoginScreen/LoginScreen'
import RegisterScreen from './screens/RegisterScreen/RegisterScreen'
import VerifyEmailScreen from './screens/VerifyEmailScreen/VerifyEmailScreen'
import ResendEmailVerificationScreen from './screens/ResendEmailVerificationScreen/ResendEmailVerificationScreen'
import ForgotPasswordScreen from './screens/ForgotPasswordScreen/ForgotPasswordScreen'
import ResetPasswordScreen from './screens/ResetPasswordScreen/ResetPasswordScreen'
import TasksListScreen from './screens/TasksListScreen/TasksListScreen'
import TaskDetailScreen from './screens/TaskDetailScreen/TaskDetailScreen'
import TaskFormScreen from './screens/TaskFormScreen/TaskFormScreen'
import CategoriesListScreen from './screens/CategoriesListScreen/CategoriesListScreen'
import CategoryDetailScreen from './screens/CategoryDetailScreen/CategoryDetailScreen'
import CategoryFormScreen from './screens/CategoryFormScreen/CategoryFormScreen'

const App = () => {
  return (
    <Routes>
      <Route element={<AuthMiddleware />}>
        <Route element={<AppLayout />}>
          <Route path='/' element={<TasksListScreen />} />
          <Route path='/home' element={<TasksListScreen />} />
          <Route path='/tasks' element={<TasksListScreen />} />
          <Route path='/tasks/new' element={<TaskFormScreen />} />
          <Route path='/tasks/:task_id' element={<TaskDetailScreen />} />
          <Route path='/tasks/:task_id/edit' element={<TaskFormScreen />} />

          <Route path='/categories' element={<CategoriesListScreen />} />
          <Route path='/categories/new' element={<CategoryFormScreen />} />
          <Route path='/categories/:category_id' element={<CategoryDetailScreen />} />
          <Route path='/categories/:category_id/edit' element={<CategoryFormScreen />} />
        </Route>
      </Route>

      <Route path='/login' element={<LoginScreen />} />
      <Route path='/register' element={<RegisterScreen />} />
      <Route path='/verify-email' element={<VerifyEmailScreen />} />
      <Route path='/resend-email-verification' element={<ResendEmailVerificationScreen />} />
      <Route path='/forgot-password' element={<ForgotPasswordScreen />} />
      <Route path='/reset-password' element={<ResetPasswordScreen />} />
      <Route path='*' element={<Navigate to='/' replace />} />
    </Routes>
  )
}

export default App
