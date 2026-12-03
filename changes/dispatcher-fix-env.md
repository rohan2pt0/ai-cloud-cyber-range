Dispatcher workflow fix: GitHub refused dispatch.yml because a job-level env read the runner context; the path is now set inside the step, and a test holds it.
