    // src/pages/Components/Card.jsx

    export function Card({ children }) {
        return (
        <div className="rounded-xl border bg-white shadow p-6">
            {children}
        </div>
        );
    }
    
    export function CardContent({ children }) {
        return <div className="p-4">{children}</div>;
    }
    