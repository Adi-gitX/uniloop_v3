const fetch = require('node-fetch');

async function testAttendanceAPI() {
    console.log('Testing Newton School Attendance API...\n');

    const apiUrl = `https://my.newtonschool.co/api/v2/course/h/kgpfz74eb6pe/self_performance/?metrics=lectures`;

    try {
        const response = await fetch(apiUrl, {
            headers: {
                "accept": "application/json, text/plain, */*",
                "authorization": "Bearer 3LZWv7di4moRujCQGrl1LuZMV2h9Xx",
                "client-id": "1I4rv6bekM8zAZfjwf4pxC6i4BFgP2M8hqWdvY7M",
                "client-secret": "f3zqwMUUQ5VJOFQAuoAWlDJlfjauOTHNRy8djit9XgjjQcdrQn3WYj6k5qGPvpZDGNuKxacOvaSUddQ6fX9GOjVWWG2GKrUHQQIiXUE1rmveA1NihaWUavL4uqR6xRo9"
            }
        });

        console.log('Response status:', response.status);

        if (!response.ok) {
            const text = await response.text();
            console.log('Error response:', text);
            return;
        }

        const data = await response.json();
        console.log('Raw API Response:', JSON.stringify(data, null, 2));
        console.log('');

        const totalLectures = data.total_lectures || 0;
        const attendedLectures = data.total_lectures_attended || 0;
        const percentage = totalLectures > 0
            ? ((attendedLectures / totalLectures) * 100).toFixed(1)
            : 0;

        console.log('Calculated:');
        console.log('- Total lectures:', totalLectures);
        console.log('- Attended:', attendedLectures);
        console.log('- Percentage:', percentage + '%');

    } catch (err) {
        console.error('Error:', err.message);
    }
}

testAttendanceAPI();
