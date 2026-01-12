import { Routes } from '@angular/router';
import { HomeComponent } from './pages/dashboard/home/home.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { FormElementsComponent } from './pages/forms/form-elements/form-elements.component';
import { BasicTablesComponent } from './pages/tables/basic-tables/basic-tables.component';
import { BlankComponent } from './pages/blank/blank.component';
import { NotFoundComponent } from './pages/other-page/not-found/not-found.component';
import { AppLayoutComponent } from './shared/layout/app-layout/app-layout.component';
import { InvoicesComponent } from './pages/invoices/invoices.component';
import { LineChartComponent } from './pages/charts/line-chart/line-chart.component';
import { BarChartComponent } from './pages/charts/bar-chart/bar-chart.component';
import { AlertsComponent } from './pages/ui-elements/alerts/alerts.component';
import { AvatarElementComponent } from './pages/ui-elements/avatar-element/avatar-element.component';
import { BadgesComponent } from './pages/ui-elements/badges/badges.component';
import { ButtonsComponent } from './pages/ui-elements/buttons/buttons.component';
import { ImagesComponent } from './pages/ui-elements/images/images.component';
import { VideosComponent } from './pages/ui-elements/videos/videos.component';
import { SignInComponent } from './pages/auth-pages/sign-in/sign-in.component';
import { SignUpComponent } from './pages/auth-pages/sign-up/sign-up.component';
import { CalenderComponent } from './pages/calender/calender.component';
import { EnergyComponent } from './pages/analysis/energy/energy.component';
import { WaterTotalizerComponent } from './pages/analysis/water-totalizer/water-totalizer.component';
import { WaterLiveFlowComponent } from './pages/analysis/water-live-flow/water-live-flow.component';
import { CurrentComponent } from './pages/analysis/current/current.component';
import { VoltagePairComponent } from './pages/analysis/voltage-pair/voltage-pair.component';
import { VoltageNeutralComponent } from './pages/analysis/voltage-neutral/voltage-neutral.component';
import { PowerComponent } from './pages/analysis/power/power.component';
import { PowerFactorComponent } from './pages/analysis/power-factor/power-factor.component';
import { ComparativeAnalysisComponent } from './pages/analysis/comparative-analysis/comparative-analysis.component';

export const routes: Routes = [
  {
    path:'',
    component:AppLayoutComponent,
    children:[
      {
        path: '',
        component: HomeComponent,
        pathMatch: 'full',
        title: 'OWM-Dying Dashboard',
      },
      {
        path:'calendar',
        component:CalenderComponent,
        title:'Angular Calender | OWM Dying Monitor'
      },
      {
        path:'profile',
        component:ProfileComponent,
        title:'Angular Profile Dashboard | OWM Dying Monitor'
      },
      {
        path:'form-elements',
        component:FormElementsComponent,
        title:'Angular Form Elements Dashboard | OWM Dying Monitor'
      },
      {
        path:'basic-tables',
        component:BasicTablesComponent,
        title:'Angular Basic Tables Dashboard | OWM Dying Monitor'
      },
      {
        path:'blank',
        component:BlankComponent,
        title:'Angular Blank Dashboard | OWM Dying Monitor'
      },
      // support tickets
      {
        path:'invoice',
        component:InvoicesComponent,
        title:'Angular Invoice Details Dashboard | OWM Dying Monitor'
      },
      {
        path:'line-chart',
        component:LineChartComponent,
        title:'Angular Line Chart Dashboard | OWM Dying Monitor'
      },
      {
        path:'bar-chart',
        component:BarChartComponent,
        title:'Angular Bar Chart Dashboard | OWM Dying Monitor'
      },
      {
        path:'alerts',
        component:AlertsComponent,
        title:'Angular Alerts Dashboard | OWM Dying Monitor'
      },
      {
        path:'avatars',
        component:AvatarElementComponent,
        title:'Angular Avatars Dashboard | OWM Dying Monitor'
      },
      {
        path:'badge',
        component:BadgesComponent,
        title:'Angular Badges Dashboard | OWM Dying Monitor'
      },
      {
        path:'buttons',
        component:ButtonsComponent,
        title:'Angular Buttons Dashboard | OWM Dying Monitor'
      },
      {
        path:'images',
        component:ImagesComponent,
        title:'Angular Images Dashboard | OWM Dying Monitor'
      },
      {
        path:'videos',
        component:VideosComponent,
        title:'Angular Videos Dashboard | OWM Dying Monitor'
      },
      {
        path:'energy',
        component:EnergyComponent,
        title:'Energy Analysis | OWM Dying Monitor'
      },
      {
        path:'water-totalizer',
        component:WaterTotalizerComponent,
        title:'Water Totalizer | OWM Dying Monitor'
      },
      {
        path:'water-live-flow',
        component:WaterLiveFlowComponent,
        title:'Water Live Flow | OWM Dying Monitor'
      },
      {
        path:'current',
        component:CurrentComponent,
        title:'Current Analysis | OWM Dying Monitor'
      },
      {
        path:'voltage-pair',
        component:VoltagePairComponent,
        title:'Voltage Pair | OWM Dying Monitor'
      },
      {
        path:'voltage-neutral',
        component:VoltageNeutralComponent,
        title:'Voltage Neutral | OWM Dying Monitor'
      },
      {
        path:'power',
        component:PowerComponent,
        title:'Power Analysis | OWM Dying Monitor'
      },
      {
        path:'power-factor',
        component:PowerFactorComponent,
        title:'Power Factor | OWM Dying Monitor'
      },
      {
        path:'comparative-analysis',
        component:ComparativeAnalysisComponent,
        title:'Comparative Analysis | OWM Dying Monitor'
      },
    ]
  },
  // auth pages
  {
    path:'signin',
    component:SignInComponent,
    title:'Angular Sign In Dashboard | OWM Dying Monitor'
  },
  {
    path:'signup',
    component:SignUpComponent,
    title:'Angular Sign Up Dashboard | OWM Dying Monitor'
  },
  // error pages
  {
    path:'**',
    component:NotFoundComponent,
    title:'Angular NotFound Dashboard | OWM Dying Monitor'
  },
];
