import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'

export default function Layout() {
    return (
        <div className="flex flex-col w-full h-full" style={{ background: 'var(--bg-base)' }}>
            <Navbar />
            <div className="flex-1 min-h-0 overflow-hidden">
                <Outlet />
            </div>
        </div>
    )
}
