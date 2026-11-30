"""Functional crawler permissions, not a snapshot of robots.txt."""
from pathlib import Path
from urllib.robotparser import RobotFileParser
import unittest

class CrawlerAccess(unittest.TestCase):
    def test_product_images_are_crawlable_without_opening_private_api_paths(self):
        robots = RobotFileParser()
        robots.parse((Path(__file__).parents[2] / 'public/robots.txt').read_text().splitlines())
        for agent in ['Googlebot', 'Bingbot', 'OtherBot']:
            with self.subTest(agent=agent):
                self.assertTrue(robots.can_fetch(agent, 'https://goldcenterstr.com/api/public/media/bar.webp'))
                self.assertTrue(robots.can_fetch(agent, 'https://goldcenterstr.com/products/bar'))
                self.assertFalse(robots.can_fetch(agent, 'https://goldcenterstr.com/api/private'))
                self.assertFalse(robots.can_fetch(agent, 'https://goldcenterstr.com/admin'))

if __name__ == '__main__':
    unittest.main()