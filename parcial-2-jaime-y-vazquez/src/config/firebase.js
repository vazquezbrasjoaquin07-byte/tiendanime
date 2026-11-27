import { initializeApp } from 'firebase/app'
import { firebaseConfig, firebaseConfigurado } from './entorno'
export const app = firebaseConfigurado ? initializeApp(firebaseConfig) : null
