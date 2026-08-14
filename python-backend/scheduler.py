from apscheduler.schedulers.blocking import BlockingScheduler
from scraper import run_job_scouting_agent

scheduler = BlockingScheduler(timezone="Asia/Kolkata")

# Runs everyday at 2:00 PM (14:00) IST
scheduler.add_job(run_job_scouting_agent, 'cron', hour=14, minute=0)

if __name__ == "__main__":
    print("Agent scheduler initialized. Daily run set for 2:00 PM IST.")
    scheduler.start()
