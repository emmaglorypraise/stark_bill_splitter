"use client";
import React from "react";
import { createRoot } from 'react-dom/client'
import './index.css'
import { StarknetProvider } from './Root'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StarknetProvider >
    <App />
  </StarknetProvider>,
)
