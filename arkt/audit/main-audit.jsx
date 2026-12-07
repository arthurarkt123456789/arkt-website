import '../fonts.css';
import '../styles.css';
import '../components.css';
import '../components2.css';
import './audit.css';
import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import AuditPage from './AuditPage.jsx';

document.documentElement.classList.add('js');

const data = window.__AUDIT__;
const root = document.getElementById('root');

if (data) {
  hydrateRoot(root, <AuditPage audit={data.audit} reglages={data.reglages} />);
} else {
  root.innerHTML = '<p style="padding:48px 24px;font-family:Inter,sans-serif">Page introuvable.</p>';
}
