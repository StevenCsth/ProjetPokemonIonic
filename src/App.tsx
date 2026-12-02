import { Route } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { lazy, Suspense } from 'react';
import { IonSpinner } from '@ionic/react';
import NavBar from './components/NavBar';

// Chaque page est chargée à la demande pour alléger le premier affichage.
const Home = lazy(() => import('./pages/Home'));
const Teams = lazy(() => import('./pages/Teams'));
const Detail = lazy(() => import('./pages/Detail'));

const PageLoader = () => (
  <div className="page-loader" role="status" aria-label="Loading">
    <IonSpinner name="crescent" />
  </div>
);

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* Theme variables */
import './theme/variables.css';
import './App.css';

setupIonicReact();

const App: React.FC = () => (
  <IonApp>
    <IonReactRouter>
      <NavBar />
      <IonRouterOutlet>
        <Route exact path="/">
          <Suspense fallback={<PageLoader />}>
            <Home />
          </Suspense>
        </Route>
        <Route exact path="/teams">
          <Suspense fallback={<PageLoader />}>
            <Teams />
          </Suspense>
        </Route>
        <Route exact path="/pokemon/:name">
          <Suspense fallback={<PageLoader />}>
            <Detail />
          </Suspense>
        </Route>
      </IonRouterOutlet>
    </IonReactRouter>
  </IonApp>
);

export default App;
