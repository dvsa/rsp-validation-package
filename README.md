# Roadside Payments Validation Package

## Description
An NPMJS package for centralised validation required by RSP. This package is built on Node.JS v24.

This package is also available at: https://www.npmjs.com/package/@dvsa/rsp-validation

## Installation
If using Node.JS:

    npm i @dvsa/rsp-validation

## Usage

Import a schema and use Zod's `safeParse` to validate input:

```ts
import { paymentSchema } from '@dvsa/rsp-validation';

function validatePayment(request: unknown) {
  const result = paymentSchema.safeParse(request);

  if (!result.success) {
    throw result.error;
  }

  return result.data;
}
```

The package also exports `groupPaymentSchema`, `penaltySchema`,
`penaltyGroupSchema`, `tokenSchema`, and
`cpmsGroupPaymentSchema`. Use `parse` if validation errors should throw.

`penaltyIdSchema` is also available for validating the format of an individual
penalty ID. It does not check whether the penalty exists.

## Instructions for running locally
### Set correct Node.JS version

    nvm use

### Install required dependencies

    npm i

### Build the the package

    npm run build

### Running unit tests

    npm test

### Type-check and build the package

    npm run check:build

### Test with a consumer microservice

Build and link this package:

```sh
npm run build
npm link
```

In the consumer microservice, link the package:

```sh
npm link @dvsa/rsp-validation
```

Run the consumer's tests or start it locally. Rebuild this package after making changes.
Run `npm ci` in the consumer to restore its locked dependencies.

## Publishing Package

Release Please creates a release pull request based on conventional commits.
Mark breaking changes in the commit message.

On pushes to `main`, the release workflow runs tests, security checks and a
build. After these pass, Release Please creates a GitHub release if appropriate,
and the workflow publishes the built package to npm. The npm token must have
permission to publish to the DVSA npm organisation.
