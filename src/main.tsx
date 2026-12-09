// Web client entry point mounting DataDip with Solid 2.
import { render } from '@solidjs/web'
import { App } from './App.tsx'
import { initTooltips } from './lib/tooltip.ts'
import './styles.css'

initTooltips()
render(() => <App />, document.getElementById('root')!)
