import React from 'react';
import { renderToString } from 'react-dom/server';
import AuditPage from './AuditPage.jsx';

export function renderAudit(audit, reglages) {
  return renderToString(<AuditPage audit={audit} reglages={reglages} />);
}
