import React from 'react';
import {createRoot} from 'react-dom/client';
import {StaffPortal} from './StaffPortal';
import './original.css';
import './sample.css';
createRoot(document.getElementById('root')!).render(<><div className="sample-banner"><span><strong>SAMPLE DASHBOARD</strong> · Original Kaaya interface with fictional data. Changes reset on refresh.</span><a href="/work/kaaya-dashboard">← Project</a><button onClick={()=>location.reload()}>Reset sample</button></div><StaffPortal /></>);
