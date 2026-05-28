import axios from 'axios';
import * as cheerio from 'cheerio';

async function testWebtoons() {
  const url = 'https://www.webtoons.com/id/ranking/trending';
  console.log(`Testing URL: ${url}`);
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
        'Referer': 'https://www.webtoons.com/',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      },
      timeout: 15000
    });
    console.log(`Status: ${response.status}`);
    console.log(`Response length: ${response.data.length}`);
    const $ = cheerio.load(response.data);
    
    // Check if we got the list
    const items = $('.webtoon_list > li');
    console.log(`Found ${items.length} webtoon list items.`);
    
    if (items.length > 0) {
      items.each((i, el) => {
        if (i < 3) {
          const a = $(el).find('a.link');
          const title = a.find('.title').text().trim();
          const genre = a.find('.genre').text().trim();
          const likes = a.find('.view_count.type_like').text().trim();
          const img = a.find('img').attr('src');
          const trend = a.find('.ranking_text em').attr('class') || '';
          const trendVal = a.find('.ranking_text em').text().replace(/ke atas|ke bawah/g, '').trim();
          console.log(`Rank ${i + 1}: ${title} [Genre: ${genre}, Likes: ${likes}, Trend: ${trend} (${trendVal}), Img: ${img}]`);
        }
      });
    } else {
      console.log('HTML sample (first 1000 chars):');
      console.log(response.data.substring(0, 1000));
    }
  } catch (error) {
    console.error('Error fetching Webtoons:', error.message);
    if (error.response) {
      console.log('Response Status:', error.response.status);
      console.log('Response Headers:', error.response.headers);
    }
  }
}

testWebtoons();
