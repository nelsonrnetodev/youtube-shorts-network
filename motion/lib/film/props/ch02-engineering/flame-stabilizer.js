/* ch02-engineering prop "flame-stabilizer": the thin perforated ring that steadies a gas burner's flames only makes
   sense on its burner, so this id shows the same machine as "gas-stove-burner", where it is the part "flame ring". */
F.prop("ch02-engineering", "flame-stabilizer", (api) => F.props["ch02-engineering"]["gas-stove-burner"](api));
