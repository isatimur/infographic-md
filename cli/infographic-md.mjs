#!/usr/bin/env node
// Entry point for `npx infographic-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/infographic-md/scripts/infographic-md.mjs';

main();
