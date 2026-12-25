import api from './axios';

const codeApi = {
  run: (payload) => api.post('/code/run', payload),
  execute: (payload) => api.post('/code/execute', payload),
  judge: (payload, config) => api.post('/code/judge', payload, config),
  submit: (payload, config) => api.post('/code/submit', payload, config),
  status: () => api.get('/code/status')
};

export default codeApi;
