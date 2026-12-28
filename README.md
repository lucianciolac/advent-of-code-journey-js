# Advent of Code - JavaScript

[![Node.js](https://img.shields.io/badge/node-%3E%3D%2024-brightgreen)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Lint](https://github.com/lucianciolac/advent-of-code-journey-js/actions/workflows/lint.yml/badge.svg)](https://github.com/lucianciolac/advent-of-code-journey-js/actions/workflows/lint.yml)
[![Tests](https://github.com/lucianciolac/advent-of-code-journey-js/actions/workflows/tests.yml/badge.svg)](https://github.com/lucianciolac/advent-of-code-journey-js/actions/workflows/tests.yml)

My JavaScript solutions for [Advent of Code](https://adventofcode.com). I solve the puzzles to stay sharp with JavaScript and algorithms, and share the code for anyone looking for inspiration.

Each day has a folder, `<year>/day_<DD>/`, with one file per part. Puzzle texts and my inputs are not in the repo, because Advent of Code [asks not to share them](https://adventofcode.com/about#faq_copying). To run a solution, download your own input first.

## Solution Philosophy

Each solution is a single-file Node.js program that relies only on Node and a local input file. All logic is self-contained, making the code easy to read without navigating across multiple files.

- Uses procedural, imperative, and functional approaches
- Focuses on performance
- Prioritizes readability

## Setup

You need Node.js 24 or later. `npm install` is optional and only adds the tools for testing and linting.

To download inputs, copy `.env.example` to `.env` and set:

- `AOC_SESSION`: the value of your `session` cookie on adventofcode.com, without `session=`
- `AOC_USER_AGENT`: your email or GitHub account, as the Advent of Code automation guidelines ask

## Usage

```bash
# Download the input and create the solution files
npm run aoc:prepare             # today's puzzle, during the event (New York time)
npm run aoc:prepare -- 1        # day 1 of the latest event
npm run aoc:prepare -- 1 2025   # day 1 of 2025

# Run one day
npm run run:day -- 1            # latest year in the repo
npm run run:day -- 1 2025       # a specific year
npm run run:day -- 1 2025 2     # only part 2

# Run everything
npm run run:all                 # all years
npm run run:all -- 2025         # a single year
```

`aoc:prepare` downloads `input.txt` on every run, but creates `part1.js` and `part2.js` only if they don't exist. `run:day` shows everything a solution prints. `run:all` shows the `Answer:` and `Time:` lines in a table and stops at the first failure.
