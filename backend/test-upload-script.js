
import axios from 'axios';
import fs from 'fs';
import FormData from 'form-data';
import path from 'path';

const API_URL = 'http://localhost:3555/api';
const TEST_FILE = 'c:/Users/dhivy/Desktop/test_book.pdf';

async function testUpload() {
    try {
        console.log('1. Registering user...');
        const user = {
            username: `test${Date.now()}`,
            email: `test${Date.now()}@example.com`,
            password: 'password123'
        };
        
        try {
            await axios.post(`${API_URL}/auth/register`, user);
            console.log('   Registration successful');
        } catch (e) {
            console.log('   Registration failed (user might exist), trying login...');
        }

        console.log('2. Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: user.email,
            password: user.password
        });
        const token = loginRes.data.token;
        console.log('   Login successful, token received');

        console.log('3. Uploading file...');
        if (!fs.existsSync(TEST_FILE)) {
            throw new Error(`Test file not found at ${TEST_FILE}`);
        }

        const formData = new FormData();
        formData.append('file', fs.createReadStream(TEST_FILE));
        formData.append('title', 'Test Book Mice and Men');
        formData.append('author', 'John Steinbeck');
        formData.append('type', 'book');
        formData.append('language', 'English');

        const uploadRes = await axios.post(`${API_URL}/books/upload`, formData, {
            headers: {
                ...formData.getHeaders(),
                'Authorization': `Bearer ${token}`
            }
        });
        
        console.log('   Upload successful!');
        console.log('   Book ID:', uploadRes.data.data.book.id);
        console.log('   Status:', uploadRes.data.data.book.processingStatus);

        console.log('4. Polling for status...');
        const bookId = uploadRes.data.data.book.id;
        let attempts = 0;
        
        const poll = setInterval(async () => {
            attempts++;
            try {
                const bookRes = await axios.get(`${API_URL}/books/${bookId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const book = bookRes.data.data.book;
                console.log(`   Attempt ${attempts}: Status = ${book.processingStatus}, Progress = ${book.progress}%`);
                
                if (book.processingStatus === 'completed' || book.processingStatus === 'failed') {
                    clearInterval(poll);
                    console.log('   Final Result:', JSON.stringify(book, null, 2));
                }
                
                if (attempts > 20) {
                    clearInterval(poll);
                    console.log('   Timeout waiting for processing');
                }
            } catch (err) {
                console.error('   Error polling:', err.message);
            }
        }, 2000);

    } catch (error) {
        console.error('Test Failed:', error.response ? error.response.data : error.message);
    }
}

testUpload();
