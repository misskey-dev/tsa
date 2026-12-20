# @misskey-dev/tsa-sandbox

Runs a command in a sandbox: `sandbox-exec` on macOS, and Landlock and seccomp
through `setpriv` on Linux.

Where neither is available, a script runs under the permissions of Node.js
alone, and another command stops unless its caller lets it run as it is.
