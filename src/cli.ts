const argv = process.argv.slice(2);

if (argv.includes('--version') || argv.includes('-V')) {
  console.log('1.0.0');
  process.exit(0);
}

console.log('zombie-apocalypse: CLI not implemented yet');
