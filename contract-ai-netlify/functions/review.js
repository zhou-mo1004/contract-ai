const axios = require('axios');
const pdf = require('pdf-parse');

exports.handler = async (event, context) => {
  try {
    const API_KEY = process.env.QIANFAN_API_KEY;
    const SECRET_KEY = process.env.QIANFAN_SECRET_KEY;

    const tokenRes = await axios.post('https://aip.baidubce.com/oauth/2.0/token', null, {
      params: {
        grant_type: 'client_credentials',
        client_id: API_KEY,
        client_secret: SECRET_KEY
      }
    });

    const token = tokenRes.data.access_token;

    const buffer = Buffer.from(event.body, 'base64');
    const pdfData = await pdf(buffer);
    const text = pdfData.text.slice(0, 10000);

    const resultRes = await axios.post(
      `https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/ernie-3.5-8k?access_token=${token}`,
      {
        messages: [{
          role: "user",
          content: `你是专业合同审查AI，请输出：
1. 合同双方
2. 合同金额
3. 时间节点
4. 风险点
5. 修改建议
内容：${text}`
        }]
      }
    );

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        data: resultRes.data.result
      })
    };

  } catch (e) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        error: e.message
      })
    };
  }
};