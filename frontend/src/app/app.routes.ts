import { Routes, CanActivateFn, Router } from '@angular/router';
import {inject} from '@angular/core';
import {adminGuard} from './core/guards/admin.guard';
import {AuthService} from './core/services/auth.service';
import {userGuard} from './core/guards/user.guard';
import {assistantGuard} from './core/guards/assistant.guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Connexion',
    loadComponent: () => import('./components/auth/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'register',
    title: 'Créer un compte',
    loadComponent: () => import('./components/auth/register.component').then((m) => m.RegisterComponent)
  },
  {
    path: 'assistant',
    title: 'Assistant',
    canActivate: [assistantGuard],
    loadComponent: () => import ('./components/assistant/assistant.component').then((m) => m.AssistantComponent)
  },
  {
    path: '',
    pathMatch: 'full',
    title: 'Catalogue',
    loadComponent: () => import('./components/catalog/products/products.component').then((m) => m.ProductsComponent)
  },
  {
    path: 'products/:id',
    title: 'Produit',
    loadComponent: () => import('./components/catalog/detail/detail.component').then((m) => m.DetailComponent)
  },
  {
    path: 'cart',
    title: 'Panier',
    loadComponent: () => import('./components/cart/cart.component').then((m) => m.CartComponent)
  },
  {
    path: 'checkout',
    title: 'Validation de la commande',
    loadComponent: () => import('./components/checkout/checkout.component').then((m) => m.CheckoutComponent)
  },
  {
    path: 'payment/success',
    title: 'Paiement confirmé',
    loadComponent: () => import('./components/payment/success/success.component').then((m) => m.PaymentSuccessComponent)
  },
  {
    path: 'payment/cancel',
    title: 'Paiement annulé',
    loadComponent: () => import('./components/payment/cancel/cancel.component').then((m) => m.PaymentCancelComponent)
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./components/admin/admin.component').then((m) => m.AdminComponent),
    children: [
      {path: '', pathMatch: 'full', redirectTo: 'products'},
      {
        path: 'products',
        title: 'Administration - Produits',
        loadComponent: () => import('./components/admin/product/product.component').then((m) => m.AdminProductComponent)
      },
      {
        path: 'categories',
        title: 'Administration - Catégories',
        loadComponent: () => import('./components/admin/category/category.component').then((m) => m.AdminCategoriesComponent)
      },
      {
        path: 'purchases',
        title: 'Administration - Commandes',
        loadComponent: () => import('./components/admin/purchase/purchase.component').then((m) => m.AdminPurchasesComponent)
      },
    ]
  },
  {
    path: 'account',
    canActivate: [userGuard],
    title: 'Mon compte',
    loadComponent: () => import('./components/profile/account.component').then((m) => m.AccountComponent),
    children: [
      {path: '', pathMatch: 'full', redirectTo: 'informations'},
      {
        path: 'informations',
        title: 'Mes informations',
        loadComponent: () => import('./components/profile/information/information.component').then((m) => m.InformationComponent)
      },
      {
        path: 'purchases',
        title: 'Mes commandes',
        loadComponent: () => import('./components/profile/purchases/purchases.component').then((m) => m.PurchasesComponent)
      },
      {
        path: 'password',
        title: 'Changer mon mot de passe',
        loadComponent: () => import('./components/profile/password/password.component').then((m) => m.PasswordComponent)
      },
      {
        path: 'addresses',
        title: 'Mes adresses',
        loadComponent: () => import('./components/profile/addresses/addresses.component').then((m) => m.AddressesComponent)
      },
    ]
  },
  {path: '**', redirectTo: ''}
];
