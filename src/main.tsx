import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/kantumruy-pro'
import { lazy, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { I18nProvider } from './i18n'
import './index.css'
import NotFound from './pages/NotFound'
import { Colors, Dates, Home, Letters, Numbers, Template, Templates, TruthOrDare, YesNo } from './pages/Wheels'

// The wheel pages load at once; the rest download the first time they are opened.
const AllTools = lazy(() => import('./pages/AllTools'))
const Bracket = lazy(() => import('./pages/Bracket'))
const Christmas = lazy(() => import('./pages/Christmas'))
const Coin = lazy(() => import('./pages/Coin'))
const Dice = lazy(() => import('./pages/Dice'))
const Draw = lazy(() => import('./pages/Draw'))
const Order = lazy(() => import('./pages/Order'))
const Password = lazy(() => import('./pages/Password'))
const QrCode = lazy(() => import('./pages/QrCode'))
const RandomNumbers = lazy(() => import('./pages/RandomNumbers'))
const Scoreboard = lazy(() => import('./pages/Scoreboard'))
const SecretSanta = lazy(() => import('./pages/SecretSanta'))
const Seating = lazy(() => import('./pages/Seating'))
const Teams = lazy(() => import('./pages/Teams'))
const Timer = lazy(() => import('./pages/Timer'))
const MyWheel = lazy(() => import('./pages/Saved').then((m) => ({ default: m.MyWheel })))
const MyWheels = lazy(() => import('./pages/Saved').then((m) => ({ default: m.MyWheels })))
const About = lazy(() => import('./pages/Info').then((m) => ({ default: m.About })))
const Faq = lazy(() => import('./pages/Info').then((m) => ({ default: m.Faq })))
const HowTo = lazy(() => import('./pages/Info').then((m) => ({ default: m.HowTo })))
const Privacy = lazy(() => import('./pages/Info').then((m) => ({ default: m.Privacy })))
const Terms = lazy(() => import('./pages/Info').then((m) => ({ default: m.Terms })))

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
          <Route path="truth-or-dare" element={<TruthOrDare kind="truth" />} />
          <Route path="truth-or-dare/dare" element={<TruthOrDare kind="dare" />} />
          <Route path="numbers" element={<Numbers />} />
          <Route path="letters" element={<Letters />} />
          <Route path="dates" element={<Dates />} />
          <Route path="colors" element={<Colors />} />
          <Route path="tools" element={<AllTools />} />
          <Route path="teams" element={<Teams />} />
          <Route path="christmas" element={<Christmas />} />
          <Route path="secret-santa" element={<SecretSanta />} />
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
          <Route path="qr" element={<QrCode />} />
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
