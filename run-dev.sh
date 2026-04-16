#!/bin/bash
cd /home/z/my-project
while true; do
  bun run dev >> /home/z/my-project/dev_out.log 2>> /home/z/my-project/dev_err.log
  sleep 2
done
