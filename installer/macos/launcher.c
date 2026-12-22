// The program of "Khuc Xa Setup.app": hands over to Resources/setup.sh.
// An app whose program is itself a script can be taken for an Intel one, and macOS then asks to install Rosetta.
#include <libgen.h>
#include <limits.h>
#include <mach-o/dyld.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

int main(void) {
  char raw[PATH_MAX], real[PATH_MAX], script[PATH_MAX + 32];
  uint32_t size = sizeof raw;

  if (_NSGetExecutablePath(raw, &size) != 0 || realpath(raw, real) == NULL) return 1;
  snprintf(script, sizeof script, "%s/../Resources/setup.sh", dirname(real));
  execl("/bin/sh", "sh", script, (char *)NULL);
  return 1;
}
