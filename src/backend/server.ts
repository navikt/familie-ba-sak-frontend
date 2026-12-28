import './konfigurerApp.js';

import path from 'node:path';
import type { IApp } from '@navikt/familie-backend';
import { default as backend, ensureAuthenticated, envVar } from '@navikt/familie-backend';
import type { NextFunction, Request, Response } from 'express';
import express from 'express';

import { appConfig, frontendPath, sessionConfig } from './config.js';
import { erLokal } from './env.js';
import { logger } from './logger.js';
import { createLoggRouter } from './loggRouter.js';
import { prometheusTellere } from './metrikker.js';
import { attachToken, doProxy, doRedirectProxy } from './proxy.js';
import setupRouter from './router.js';

const port = 8000;

backend(sessionConfig, prometheusTellere, appConfig).then(async ({ app, azureAuthConfig, router }: IApp) => {
    app.use((req: Request, _res: Response, next: NextFunction) => {
        req.headers['nav-call-id'] = crypto.randomUUID();
        req.headers['nav-consumer-id'] = 'familie-ba-sak-front';
        next();
    });

    if (!erLokal()) {
        app.use('/assets', express.static(path.join(process.cwd(), frontendPath, 'assets')));
        app.use('/favicon.svg', express.static(path.join(process.cwd(), frontendPath, 'favicon.svg'), {}));
    }

    app.use('/familie-ba-sak/api', ensureAuthenticated(azureAuthConfig, true), attachToken(azureAuthConfig), doProxy());

    app.use('/redirect', doRedirectProxy());

    app.use(createLoggRouter(azureAuthConfig));

    app.use(express.json({ limit: '200mb' }));
    app.use(express.urlencoded({ limit: '200mb', extended: true }));
    app.use('/', await setupRouter(azureAuthConfig, router));

    // Error-handling middleware - må registreres etter alle andre routes
    app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
        if (res.headersSent) {
            return _next(err); // delegate to Express's default handler to close the connection
        }
        if (err.message?.includes('did not find expected authorization request details in session')) {
            logger.warn(`OIDC-sesjon mangler ved callback - brukeren omdirigeres til login. Detaljer: ${err.message}`);
            res.redirect('/login');
        }
    });

    app.listen(port, '0.0.0.0', () => {
        logger.info(`Server startet på port ${port}. Build version: ${envVar('APP_VERSION')}.`);
        if (erLokal()) {
            logger.info(`\n\n ➜ Åpne appen: http://localhost:${port} \n`);
        }
    });
});
