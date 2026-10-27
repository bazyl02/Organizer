import { useEffect, useState } from 'react';

interface HelloResponse {
    message: string;
}

function App() {
    const [message, setMessage] = useState<string>('Loading...');

    useEffect(() => {
        fetch('/api/hello')
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Failed to fetch message');
                }

                return response.json() as Promise<HelloResponse>;
            })
            .then((data) => {
                setMessage(data.message);
            })
            .catch((error) => {
                console.error(error);
                setMessage('Error connecting to backend');
            });
    }, []);

    return (
        <div>
            <h1>My Organizer</h1>
            <p>Backend says: {message}</p>
        </div>
    );
}

export default App;
