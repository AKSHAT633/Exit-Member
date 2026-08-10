const axios = require('axios');

async function test() {
  try {
    const login = await axios.post('http://localhost:5000/api/auth/login', { email: 'carol@pakka.com', password: 'hr' });
    const token = login.data.token;
    
    const exits = await axios.get('http://localhost:5000/api/exit-requests', { headers: { Authorization: `Bearer ${token}` } });
    const exitId = exits.data[0].id || exits.data[0]._id;
    console.log('Using Exit ID:', exitId);
    
    const farewell = await axios.post(`http://localhost:5000/api/exit-requests/${exitId}/farewell`, {}, { headers: { Authorization: `Bearer ${token}` } });
    console.log('SUCCESS:', farewell.data);
  } catch (error) {
    console.log('ERROR:', error.response ? error.response.data : error.message);
  }
}
test();
