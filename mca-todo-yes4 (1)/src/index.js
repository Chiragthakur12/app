import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import MobileTodoApp from './MobileTodoApp';

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<MobileTodoApp />);