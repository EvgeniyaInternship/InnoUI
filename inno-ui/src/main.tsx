import { startClinic } from './app/bootstrap';

const root = document.getElementById('root');
if (root !== null) {
  void startClinic(root);
}
