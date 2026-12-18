import sys
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By

url = sys.argv[1]
opts = Options()
opts.add_argument('--headless')
opts.add_argument('--no-sandbox')
opts.add_argument('--disable-dev-shm-usage')
driver = webdriver.Chrome(options=opts)
driver.get(url)
status = driver.find_element(By.ID, 'status').text
print('OpsPulse Status:', status)
assert status == 'System Healthy'
driver.quit()
print('SELENIUM TEST PASSED!')
