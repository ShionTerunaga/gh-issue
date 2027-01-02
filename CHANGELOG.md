# gh-issue

## 0.16.0

### Minor Changes

- [#101](https://github.com/ShionTerunaga/gh-issue/pull/101) [`183cd0d`](https://github.com/ShionTerunaga/gh-issue/commit/183cd0d67c942ffd95fc9845d6ea57857cc2187a) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Remove `init` now that `create` and `send` set up the draft workspace automatically. Add support for attaching images and videos to drafts and uploading them with `send`.

## 0.15.0

### Minor Changes

- [#96](https://github.com/ShionTerunaga/gh-issue/pull/96) [`441d497`](https://github.com/ShionTerunaga/gh-issue/commit/441d49708f69adf0f37071c043050e6e59d73c40) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Upgrade to Node.js 26.15.1 or later before installing this release. The minimum supported Node.js version has increased from 20 to 26.15.1.

    Update dependencies to resolve all 33 vulnerabilities reported by `pnpm audit`.

    Replace Commander with Gunshi for CLI argument parsing. Existing commands, aliases, and flags remain available. Help and error messages now use Gunshi's formatting.

## 0.14.2

### Patch Changes

- [#92](https://github.com/ShionTerunaga/gh-issue/pull/92) [`48679a1`](https://github.com/ShionTerunaga/gh-issue/commit/48679a1c2f90f45e957429330925f0574fa7ef0d) Thanks [@sdtech-terunagashion](https://github.com/sdtech-terunagashion)! - Fix package.json version resolution when running the bundled CLI

## 0.14.1

### Patch Changes

- [`be488b4`](https://github.com/ShionTerunaga/gh-issue/commit/be488b41d53fa29031dbbdd3f2795644752acbfb) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Upgrade package

## 0.14.0

### Minor Changes

- [`e49dace`](https://github.com/ShionTerunaga/gh-issue/commit/e49dace6ed45f45274f3b270351f23a3c00cfe70) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Adding a Subissue

## 0.13.1

### Patch Changes

- [`6934086`](https://github.com/ShionTerunaga/gh-issue/commit/6934086ce4b751c48b4442c05b6a0c0f49e4f7d9) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Set the upper limit of the `assign` list to unlimited

## 0.13.0

### Minor Changes

- [#84](https://github.com/ShionTerunaga/gh-issue/pull/84) [`0f3434a`](https://github.com/ShionTerunaga/gh-issue/commit/0f3434a570bb7ecc76218e2f5465ee2998f10cc1) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - I also included the file names in the list of templates.

### Patch Changes

- [`5378779`](https://github.com/ShionTerunaga/gh-issue/commit/537877969a44690fa29b7f78b65a3ac436033c4e) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Security Measures

## 0.12.0

### Minor Changes

- [`2c771e3`](https://github.com/ShionTerunaga/gh-issue/commit/2c771e3733a8de611a1dfcdaf1dbf21dddb06c1e) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Added the -v option to display the version

- [#80](https://github.com/ShionTerunaga/gh-issue/pull/80) [`909f3d6`](https://github.com/ShionTerunaga/gh-issue/commit/909f3d61db063a119931830d0c8586b6cb1330af) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Upgrade `ts-utility-kit`

### Patch Changes

- [`07fb34e`](https://github.com/ShionTerunaga/gh-issue/commit/07fb34e035559de99db8062bb476083e0254f8dc) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Change `multiselect` to `automultiselect`

- [#83](https://github.com/ShionTerunaga/gh-issue/pull/83) [`ef1bd79`](https://github.com/ShionTerunaga/gh-issue/commit/ef1bd79b661c3dda5dbb194c5f8e870532f60e41) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - I fixed the type of the form parser.

## 0.11.0

### Minor Changes

- [#79](https://github.com/ShionTerunaga/gh-issue/pull/79) [`4a9f467`](https://github.com/ShionTerunaga/gh-issue/commit/4a9f467c72a7dcc382ba30e22a7244202ee50b6f) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Change `—no-vim` to `—direct`

### Patch Changes

- [#77](https://github.com/ShionTerunaga/gh-issue/pull/77) [`9b9934d`](https://github.com/ShionTerunaga/gh-issue/commit/9b9934d0e9e749add69f689644388ff03a46e51e) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Changed the text color and fixed the spinner so it works

## 0.10.1

### Patch Changes

- [`2cf5ff3`](https://github.com/ShionTerunaga/gh-issue/commit/2cf5ff37236eedbfe6834b662eba62ce2e8b9518) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Upgrade according to npm

## 0.10.0

### Minor Changes

- [#69](https://github.com/ShionTerunaga/gh-issue/pull/69) [`0bb0c4d`](https://github.com/ShionTerunaga/gh-issue/commit/0bb0c4d20b0fe90dc538e60f6d0e5770de27aed7) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - We added a process to customize templates within CI and changed the command name.

### Patch Changes

- [#72](https://github.com/ShionTerunaga/gh-issue/pull/72) [`25d3ab2`](https://github.com/ShionTerunaga/gh-issue/commit/25d3ab2a771cf9f4be61d90814af140784891fa1) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - We have fixed the issue where uppercase letters could not be used in the input field.

## 0.9.1

### Patch Changes

- [#67](https://github.com/ShionTerunaga/gh-issue/pull/67) [`5391bac`](https://github.com/ShionTerunaga/gh-issue/commit/5391bac8b3a6da5e51fe39054a76f7777e95f9c6) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Changes to the Development Environment

## 0.9.0

### Minor Changes

- [`9e207c9`](https://github.com/ShionTerunaga/gh-issue/commit/9e207c9d2f0a50a332d6eb93f8f8b0a585cdf9b4) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Rename the package

## 0.8.1

### Patch Changes

- [#57](https://github.com/ShionTerunaga/gh-issue/pull/57) [`b5811f9`](https://github.com/ShionTerunaga/gh-issue/commit/b5811f953260ac12ca276999265e1cdd232aab6d) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Delete ts-shard remnants

## 0.8.0

### Minor Changes

- [`d750049`](https://github.com/ShionTerunaga/gh-issue/commit/d750049639a63d91316dc474e700c4d7e78e1e2e) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Since ts-shard has been deprecated, we have switched to ts-utility-kit.

## 0.7.0

### Minor Changes

- [#52](https://github.com/ShionTerunaga/gh-issue/pull/52) [`63656e7`](https://github.com/ShionTerunaga/gh-issue/commit/63656e7aa5e74489078f9c06033211732a18a8e4) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - We have enabled assignment.

## 0.6.0

### Minor Changes

- [#48](https://github.com/ShionTerunaga/gh-issue/pull/48) [`f36847e`](https://github.com/ShionTerunaga/gh-issue/commit/f36847e00a5deb84cfba43bc6fea2e313b09bcc9) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Create the `add` command for creating templates

### Patch Changes

- [#50](https://github.com/ShionTerunaga/gh-issue/pull/50) [`5117632`](https://github.com/ShionTerunaga/gh-issue/commit/51176327d6a1df97fc0c776bb282bf1cce6d32df) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Remove the error that occurs when closing Vim

## 0.5.1

### Patch Changes

- [#46](https://github.com/ShionTerunaga/gh-issue/pull/46) [`f1ed9fe`](https://github.com/ShionTerunaga/gh-issue/commit/f1ed9fe5d8d604f880daa5882c3f8e5890c15ab1) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Fixed the init flow.

## 0.5.0

### Minor Changes

- [#43](https://github.com/ShionTerunaga/gh-issue/pull/43) [`3d36415`](https://github.com/ShionTerunaga/gh-issue/commit/3d364158d4cf10ffcc1a6d66cdd845799823243d) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Add editing options for the text area

- [#41](https://github.com/ShionTerunaga/gh-issue/pull/41) [`5cdfaad`](https://github.com/ShionTerunaga/gh-issue/commit/5cdfaade41f76f140f112046a26d03a661f2b1e6) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Add Markdown input support to the text area

## 0.4.2

### Patch Changes

- [`f0b9512`](https://github.com/ShionTerunaga/gh-issue/commit/f0b9512576ce0f9a1ef2e55d3222bc679093e014) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Vulnerability Response

## 0.4.1

### Patch Changes

- [#37](https://github.com/ShionTerunaga/gh-issue/pull/37) [`835ee48`](https://github.com/ShionTerunaga/gh-issue/commit/835ee486633a4541a189e05097531ca8f3996857) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - I removed the `console.log` statements so that all messages are displayed internally.

## 0.4.0

### Minor Changes

- [#31](https://github.com/ShionTerunaga/gh-issue/pull/31) [`969fc40`](https://github.com/ShionTerunaga/gh-issue/commit/969fc402c212d0fbea0f2ee2b4cded8dd9b3f82f) Thanks [@laserbeam2045](https://github.com/laserbeam2045)! - Add the `--all` option

### Patch Changes

- [`dfb172d`](https://github.com/ShionTerunaga/gh-issue/commit/dfb172d45c46f6ed0137502b52c27c5b11d3bc25) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Fix template

## 0.3.3

### Patch Changes

- [`d879d72`](https://github.com/ShionTerunaga/gh-issue/commit/d879d72229cd796c04fb25244923ebf182c098ae) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Remove the conditions for `main` to run

## 0.3.2

### Patch Changes

- [#18](https://github.com/ShionTerunaga/gh-issue/pull/18) [`15ed45a`](https://github.com/ShionTerunaga/gh-issue/commit/15ed45aba74fb89ddcbe9f50e1611daedda029db) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - change template

## 0.3.1

### Patch Changes

- [#15](https://github.com/ShionTerunaga/gh-issue/pull/15) [`e222d71`](https://github.com/ShionTerunaga/gh-issue/commit/e222d71bafa96d379b6276ba4113818eee9e90ee) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - change readme

## 0.3.0

### Minor Changes

- [#13](https://github.com/ShionTerunaga/gh-issue/pull/13) [`56c6ca3`](https://github.com/ShionTerunaga/gh-issue/commit/56c6ca39862ffb00d9f28cab20d1c6c87ec15fcb) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - create send command

## 0.2.0

### Minor Changes

- [#6](https://github.com/ShionTerunaga/gh-issue/pull/6) [`6a4275a`](https://github.com/ShionTerunaga/gh-issue/commit/6a4275a8d031b0601940e7d4a2f426ff36161987) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Create a command (create) to create a template

## 0.1.0

### Minor Changes

- [`4b15345`](https://github.com/ShionTerunaga/gh-issue/commit/4b15345593c320aec32acc5c49f2da77f833aafc) Thanks [@ShionTerunaga](https://github.com/ShionTerunaga)! - Create issue template
