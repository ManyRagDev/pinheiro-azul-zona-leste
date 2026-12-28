import './tokens.css'
import { createRoot } from 'react-dom/client'
import Public from './portal/Public'
import { publicAddress } from './routes'
const address = publicAddress(new URL(location.href))
if (address !== location.pathname + location.search + location.hash)
  history.replaceState(null, '', address)

createRoot(document.getElementById('root')!).render(<Public />)
