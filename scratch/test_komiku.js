import axios from 'axios';
import * as cheerio from 'cheerio';

async function testUrl(url) {
  console.log(`\nTesting URL: ${url}`);
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Referer': 'https://komiku.org/',
        'Origin': 'https://komiku.org'
      },
      timeout: 10000
    });
    console.log(`Status: ${response.status}`);
    console.log(`Response length: ${response.data.length}`);
    const $ = cheerio.load(response.data);
    const count = $('.bge').length;
    console.log(`Number of .bge elements: ${count}`);
    
    if (count > 0) {
      const titles = [];
      $('.bge').each((i, el) => {
        if (i < 3) {
          titles.push($(el).find('.kan h3').text().trim());
        }
      });
      console.log('Sample titles:', titles);
    } else {
      console.log('HTML Snippet (first 500 chars):', response.data.substring(0, 500));
    }
  } catch (error) {
    console.error(`Error for ${url}:`, error.message);
  }
}

async function run() {
  await testUrl('https://api.komiku.org/manga/?tipe=manga');
  await testUrl('https://komiku.org/pustaka/?tipe=manga');
  await testUrl('https://komiku.org/pustaka/?tipe=manhwa');
}

run();
