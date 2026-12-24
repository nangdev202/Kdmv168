import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/kantumruy-pro'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { I18nProvider } from './i18n'
import './index.css'
import Password from './pages/Password'
import RandomNumbers from './pages/RandomNumbers'
import Scoreboard from './pages/Scoreboard'
import Timer from './pages/Timer'
import Order from './pages/Order'
import { MyWheel, MyWheels } from './pages/Saved'
import Coin from './pages/Coin'
import Draw from './pages/Draw'
import Dice from './pages/Dice'
import Teams from './pages/Teams'
import Bracket from './pages/Bracket'
import Seating from './pages/Seating'
import { About, Faq, HowTo, Privacy, Terms } from './pages/Info'
import NotFound from './pages/NotFound'
import { Colors, Dates, Home, Letters, Numbers, Template, Templates, YesNo } from './pages/Wheels'

// Only the built app is cached, so development always shows the latest code.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="yes-no" element={<YesNo />} />
          <Route path="numbers" element={<Numbers />} />
          <Route path="letters" element={<Letters />} />
          <Route path="dates" element={<Dates />} />
          <Route path="colors" element={<Colors />} />
          <Route path="teams" element={<Teams />} />
          <Route path="coin" element={<Coin />} />
          <Route path="dice" element={<Dice />} />
          <Route path="order" element={<Order />} />
          <Route path="my-wheels" element={<MyWheels />} />
          <Route path="my-wheels/:id" element={<MyWheel />} />
          <Route path="draw" element={<Draw />} />
          <Route path="timer" element={<Timer />} />
          <Route path="bracket" element={<Bracket />} />
          <Route path="seating" element={<Seating />} />
          <Route path="score" element={<Scoreboard />} />
          <Route path="random" element={<RandomNumbers />} />
          <Route path="password" element={<Password />} />
          <Route path="templates" element={<Templates />} />
          <Route path="templates/:id" element={<Template />} />
          <Route path="how-to-use" element={<HowTo />} />
          <Route path="faq" element={<Faq />} />
          <Route path="about" element={<About />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </I18nProvider>
  </StrictMode>,
)
