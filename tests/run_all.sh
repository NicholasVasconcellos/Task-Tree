#!/bin/bash
set -e
TESTS_DIR="$(dirname "$0")"
PASS=0; TOTAL=0

echo ""
echo "========================================"
echo "  Running All Tests"
echo "========================================"
echo ""

for test_file in "$TESTS_DIR"/[0-9]*.sh; do
  [ -e "$test_file" ] || continue
  TOTAL=$((TOTAL + 1))
  TEST_NAME=$(basename "$test_file" .sh)
  echo "--- $TEST_NAME ---"
  if bash "$test_file"; then
    PASS=$((PASS + 1)); echo "  PASS"
  else
    echo "  FAIL: $test_file"
    echo "Stopped. $PASS/$TOTAL passed."
    exit 1
  fi
  echo ""
done

echo "========================================"
echo "  All $TOTAL tests passed."
echo "========================================"
