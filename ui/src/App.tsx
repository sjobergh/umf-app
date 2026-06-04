import { Route, Routes } from 'react-router'
import { LoginPage } from './pages/LoginPage'

import './App.css'

function LoginRoute() {
  //auth here

  return <LoginPage />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />
    </Routes>
  );
}

