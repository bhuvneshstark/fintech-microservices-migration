#!/bin/sh
cd /home/z/my-project
exec bun run dev > /home/z/my-project/dev_out.log 2> /home/z/my-project/dev_err.log
