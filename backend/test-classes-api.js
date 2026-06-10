const fetch = require('node-fetch');

async function testClassesAPI() {
    // Test with today's date
    const targetDate = new Date('2025-12-04');

    // Set to start of day
    targetDate.setHours(0, 0, 0, 0);
    const startTimestamp = targetDate.getTime();

    // Set to end of day
    const endDate = new Date(targetDate);
    endDate.setHours(23, 59, 59, 999);
    const endTimestamp = endDate.getTime();

    console.log('Testing Newton School API...');
    console.log('Date:', targetDate.toISOString());
    console.log('Start timestamp:', startTimestamp);
    console.log('End timestamp:', endTimestamp);
    console.log('');

    const courseHashes = "dbec8192u3tu,8lknld61ccf0,deg7vfgeadex,ie3va732jnw4,h3ichttxw5s1,5y6ioium3v1q,kicek3v06gwj,z8jcai5hliet,85jvwoddf6dc,hy22l8pw0c6y";

    const apiUrl = `https://my.newtonschool.co/api/v2/course/h/kgpfz74eb6pe/lecture_slot/all/?pagination=false&start_timestamp=${startTimestamp}&end_timestamp=${endTimestamp}&filter_course_hashes=${courseHashes}`;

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
        console.log('Number of classes returned:', data.length);
        console.log('');

        if (data.length > 0) {
            console.log('First class example:');
            const first = data[0];
            console.log('- Course:', first.course?.short_display_name);
            console.log('- Lecture:', first.lecture?.title);
            console.log('- Room:', first.room?.name);
            console.log('- Start:', new Date(first.start_timestamp).toLocaleString());
            console.log('- End:', new Date(first.end_timestamp).toLocaleString());
            console.log('');

            console.log('All classes:');
            data.forEach((cls, i) => {
                const course = cls.course || {};
                const room = cls.room || {};
                const start = new Date(cls.start_timestamp);
                console.log(`${i + 1}. ${course.short_display_name} - ${room.name} - ${start.toLocaleTimeString()}`);
            });
        } else {
            console.log('No classes found for this date');
        }

    } catch (err) {
        console.error('Error:', err.message);
    }
}

testClassesAPI();
