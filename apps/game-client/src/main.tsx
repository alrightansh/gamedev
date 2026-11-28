import { createRoot } from 'react-dom/client';
import { App } from './App';
import { RigViewer } from './ui/RigViewer';

const rig = new URLSearchParams(location.search).has('rig');
if (rig) document.body.style.overflow = 'auto';
createRoot(document.getElementById('root')!).render(rig ? <RigViewer /> : <App />);
