'use client'

import { useEffect, useState } from 'react';
import { Divider, Flex, List, Pagination, Row, Skeleton } from 'antd';
import InfiniteScroll from 'react-infinite-scroll-component';

import PostCard from '@/components/Post/PostCard';
import { PostType } from '@/const/types/post.type';

export default function ListPostView() {
  const [data, setData] = useState<PostType[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/posts');
      if (response.ok) {
        const posts: PostType[] = await response.json();
        console.log({ posts });
        
        setData(posts);
      }
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const posts = [
    {
        "id": "694549e86859411a13614032",
        "type": "post",
        "connectors": {
            "6944e8d0bc97501f95c0d437": {
                "status": "done",
                "platformId": "842384928966975",
                "subtype": "facebook",
                "platformPostId": "842384928966975_122110139937131649",
                "name": "Social door for test2",
                "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/592100491_122105885877131649_5385978603218506436_n.jpg?stp=c0.572.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=107&ccb=1-7&_nc_sid=f907e8&_nc_ohc=vspuJWko-YIQ7kNvwHpEPc9&_nc_oc=Adnz_GRHopsCzMAQf4TVhvkDZ23a1AoWwlckDON5HY4k_uw8YeeVqCz4eUsyjeFQoMdsGE1rDdjjVSZMh-I0SwsZ&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=Rq8RnkGcapoIuACtlIvqVg&_nc_tpa=Q5bMBQELev_O0IlyGDAyr3gP0snCKYqi4OEjOnHfH_GoqIHTl3GpMLsrY7yGNPYVjvTgR6MUX32qiZaD&oh=00_AfmTQ3bGRQY6xiyxxDxOlHDnD8sZcS6400ex9A8TixYAjw&oe=694AB898"
            },
            "6944e8d0bc97501f95c0d436": {
                "status": "done",
                "platformId": "899895373206208",
                "subtype": "facebook",
                "platformPostId": "899895373206208_122108701467144507",
                "name": "Social door for test",
                "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/587935594_122146135256699113_8764859478070413724_n.jpg?stp=c0.73.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=100&ccb=1-7&_nc_sid=f907e8&_nc_ohc=Ah4AfF3-GiEQ7kNvwE-wdOz&_nc_oc=AdkOgGGn3QJTucN7Zf9rdTOcQUnhfLyBFi6gXAq6yw6ECZwlA5LyTV4TbvLS7K85LsnAPwsLMPMZ2VeOKF7dgFVY&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=WFlW7p96z0YXP-Ud-XCX1g&_nc_tpa=Q5bMBQEzomJIeVh-h0t2hJGG1cKFmWqJiFIY3iUQlOu-valm05oMe33G4m80u9bBJ7daTml24ON3UWPD&oh=00_AflKpLIblKarqmLui4CbxkSpZHEzxaEjvo8lS1QnMk12Cg&oe=694AAA36"
            }
        },
        "description": `Ở Việt Nam giờ muốn có quốc tịch Mỹ dễ quá.
Dân Nam kỳ chánh gốc thì phải nói và bảo vệ tiếng Nam kỳ 👉 Mài dân Cali (tao dân Oslo, bên Châu Âu nha nha😒).
Lương thì thấp mà đè đầu dân phạt xe gấp mấy lần tiền lương 👉 Mài dân Cali
Sao xả lũ lên đầu dân vào lúc nửa đêm, nhân tai chứ thiên tai gì 👉 Mài dân Cali
Bắt mấy người giàu rồi tiền lừa gạt vô tay trùm cuối là nhà nước, sao không trả lại cho nạn nhân 👉 Mài dân Cali
Cười ẻ với tụi bây🤣🤣🤣. Bộ tưởng muốn thành dân Cali dễ lắm hả. Ông Trump đang bán cái thẻ xanh 1 triệu đô kìa, tầm 26 tỷ chứ mấy.`,
        "files": [
            {
                "name": "test.jpeg",
                "type": "image",
                "size": 232318,
                "url": "https://social-doors-post-dev.s3.ap-southeast-1.amazonaws.com/6944e8a1bc97501f95c0d431/c3bc289b-756a-4de9-9f5b-ada9f78f0440/test.jpeg?response-content-disposition=inline&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Security-Token=IQoJb3JpZ2luX2VjECkaDmFwLXNvdXRoZWFzdC0xIkYwRAIgLxl01B%2FnXeKwxcx%2FLsjxxlC%2B7w3s6oYxle6QE2byKJkCIEpUWGZE4el77OTkzEFxqNdlQc3GnFy%2BAxRN%2BIvRptUZKuMDCPL%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEQABoMNzExMzg3MTEzMjg5IgyArSWSFcBrkwbSbewqtwO6Pg39OACmJiUDOQxpOsP2vAaDtiFueI83oZkTJF2f63KsXbIn3nEFEIEACg4H4Ehktl%2Ff%2BsQTScjzaDvEvXl8SYndL6Sk35rcLioVn%2BmS%2FE9WWZT9m29l0%2FSVWUtJVczRVWLX2T66MKIxhP4tyo1qhRn2kKTs3LzDYrOd2iwKcAtVKQbcjfn54X5dEADLfOislY7MMBcOwIJu4X%2B3BFqEGL32DLJqC63BwOeimuHrLjuyH9nOckw9N9TREiP1xARbgzXTGA9qVWYlTFab62HhdyVOa%2BA70zud8AHIL7onkrnz6%2FTnrspez%2FXzUTRpsK9PGdl%2BNwcjboWBJfQPGqgp18Zfy9Y5apxfVOUyTM42oh%2FkpfbkXsSg0uzP0FjCeeoBDqVNUwDHKQmpOHIf5MpK7Qghn8jieIgdPHfSEAnX1Hy4mCYS%2F3qhLyGPkLYVYzSHNmr5oSqvNvbA%2BXUUQaFXcC6MBgp4sNHTYUqx5eoUbKt9e6grM3Pd%2BzKND1GmAlrvUt3etB3FmnN4ZcLHtkxWXoqNjZEA1BVZZK73s9bGmUqQ5zRkGShxl7TaDuV1YsZRmVwpnrhoMIPyosoGOt8CUtaKFViZao0T0faAFpUzJ5aP2tWZebHhzRkhwoLIqdz69X3P%2BSozuJlEmBuAnxAYCO37CXovKzlUQn9%2FT%2FYV%2FxqSUC4XWWkFw1dfoipvC9a11kcqUQGLfWmM%2Fe0g%2Bh%2BigZIiSSCdDTIYQOaDT3HoYQgAYuQfg8jVi7BaRSh1WeL10LjKZ7Gz6n3hxyNljSTUo3%2BKT9EEdXZOx5Z5afliNzcDC2%2BsZdBpXkxj0spUro%2BXJ%2BMF4jh3tV0A0PpU9Ck3XFAt94moP8RBc%2F%2BcHtq637qki2cCk64gqQVN9prQjqoK0iXcN0az8Xf3Yms%2BTxT95Jw80eKZ8PksD1R4gohO7ElWlyrGr7BCxS2bbQuom6HgG9qkgDU0el4%2BjhbNAkdq0OBXmrcMrKNqYoifsbVBEnZK%2FmcyxtUNlq3x9aComcb8VpyXZMpSGgp6kNjLnvu7llqHxGPHrBuCuxJmzKb8&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=ASIA2LIPZ45EUPNB3Y7W%2F20251222%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20251222T082353Z&X-Amz-Expires=7200&X-Amz-SignedHeaders=host&X-Amz-Signature=2e4dbf992c1497e00505d0e9990bd3c2567511bdb91a8cea9803a911a4cbb045"
            },
            {
                "name": "background.jpeg",
                "type": "image",
                "size": 184310,
                "url": "https://social-doors-post-dev.s3.ap-southeast-1.amazonaws.com/6944e8a1bc97501f95c0d431/c3bc289b-756a-4de9-9f5b-ada9f78f0440/background.jpeg?response-content-disposition=inline&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Security-Token=IQoJb3JpZ2luX2VjECkaDmFwLXNvdXRoZWFzdC0xIkYwRAIgLxl01B%2FnXeKwxcx%2FLsjxxlC%2B7w3s6oYxle6QE2byKJkCIEpUWGZE4el77OTkzEFxqNdlQc3GnFy%2BAxRN%2BIvRptUZKuMDCPL%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEQABoMNzExMzg3MTEzMjg5IgyArSWSFcBrkwbSbewqtwO6Pg39OACmJiUDOQxpOsP2vAaDtiFueI83oZkTJF2f63KsXbIn3nEFEIEACg4H4Ehktl%2Ff%2BsQTScjzaDvEvXl8SYndL6Sk35rcLioVn%2BmS%2FE9WWZT9m29l0%2FSVWUtJVczRVWLX2T66MKIxhP4tyo1qhRn2kKTs3LzDYrOd2iwKcAtVKQbcjfn54X5dEADLfOislY7MMBcOwIJu4X%2B3BFqEGL32DLJqC63BwOeimuHrLjuyH9nOckw9N9TREiP1xARbgzXTGA9qVWYlTFab62HhdyVOa%2BA70zud8AHIL7onkrnz6%2FTnrspez%2FXzUTRpsK9PGdl%2BNwcjboWBJfQPGqgp18Zfy9Y5apxfVOUyTM42oh%2FkpfbkXsSg0uzP0FjCeeoBDqVNUwDHKQmpOHIf5MpK7Qghn8jieIgdPHfSEAnX1Hy4mCYS%2F3qhLyGPkLYVYzSHNmr5oSqvNvbA%2BXUUQaFXcC6MBgp4sNHTYUqx5eoUbKt9e6grM3Pd%2BzKND1GmAlrvUt3etB3FmnN4ZcLHtkxWXoqNjZEA1BVZZK73s9bGmUqQ5zRkGShxl7TaDuV1YsZRmVwpnrhoMIPyosoGOt8CUtaKFViZao0T0faAFpUzJ5aP2tWZebHhzRkhwoLIqdz69X3P%2BSozuJlEmBuAnxAYCO37CXovKzlUQn9%2FT%2FYV%2FxqSUC4XWWkFw1dfoipvC9a11kcqUQGLfWmM%2Fe0g%2Bh%2BigZIiSSCdDTIYQOaDT3HoYQgAYuQfg8jVi7BaRSh1WeL10LjKZ7Gz6n3hxyNljSTUo3%2BKT9EEdXZOx5Z5afliNzcDC2%2BsZdBpXkxj0spUro%2BXJ%2BMF4jh3tV0A0PpU9Ck3XFAt94moP8RBc%2F%2BcHtq637qki2cCk64gqQVN9prQjqoK0iXcN0az8Xf3Yms%2BTxT95Jw80eKZ8PksD1R4gohO7ElWlyrGr7BCxS2bbQuom6HgG9qkgDU0el4%2BjhbNAkdq0OBXmrcMrKNqYoifsbVBEnZK%2FmcyxtUNlq3x9aComcb8VpyXZMpSGgp6kNjLnvu7llqHxGPHrBuCuxJmzKb8&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=ASIA2LIPZ45EUPNB3Y7W%2F20251222%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20251222T082315Z&X-Amz-Expires=7200&X-Amz-SignedHeaders=host&X-Amz-Signature=071563db9e828c7261c6f7a26a0b65ca3165f93f06e0f246a17adbf8b1c63c77"
            },
        ],
        "isSchedule": true,
        "scheduleTime": 1766408926,
        "uploadId": "c3bc289b-756a-4de9-9f5b-ada9f78f0440",
        "userId": "6944e8a1bc97501f95c0d431",
        "subtype": "post",
        "createdAt": "2025-12-19T12:49:44.404Z",
        "updatedAt": "2025-12-19T12:49:44.404Z",
    },
    {
        "id": "694549e86859411a13614032",
        "type": "post",
        "connectors": {
            "6944e8d0bc97501f95c0d437": {
                "status": "done",
                "platformId": "842384928966975",
                "subtype": "facebook",
                "platformPostId": "842384928966975_122110139937131649",
                "name": "Social door for test2",
                "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/592100491_122105885877131649_5385978603218506436_n.jpg?stp=c0.572.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=107&ccb=1-7&_nc_sid=f907e8&_nc_ohc=vspuJWko-YIQ7kNvwHpEPc9&_nc_oc=Adnz_GRHopsCzMAQf4TVhvkDZ23a1AoWwlckDON5HY4k_uw8YeeVqCz4eUsyjeFQoMdsGE1rDdjjVSZMh-I0SwsZ&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=Rq8RnkGcapoIuACtlIvqVg&_nc_tpa=Q5bMBQELev_O0IlyGDAyr3gP0snCKYqi4OEjOnHfH_GoqIHTl3GpMLsrY7yGNPYVjvTgR6MUX32qiZaD&oh=00_AfmTQ3bGRQY6xiyxxDxOlHDnD8sZcS6400ex9A8TixYAjw&oe=694AB898"
            },
            "6944e8d0bc97501f95c0d436": {
                "status": "done",
                "platformId": "899895373206208",
                "subtype": "facebook",
                "platformPostId": "899895373206208_122108701467144507",
                "name": "Social door for test",
                "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/587935594_122146135256699113_8764859478070413724_n.jpg?stp=c0.73.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=100&ccb=1-7&_nc_sid=f907e8&_nc_ohc=Ah4AfF3-GiEQ7kNvwE-wdOz&_nc_oc=AdkOgGGn3QJTucN7Zf9rdTOcQUnhfLyBFi6gXAq6yw6ECZwlA5LyTV4TbvLS7K85LsnAPwsLMPMZ2VeOKF7dgFVY&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=WFlW7p96z0YXP-Ud-XCX1g&_nc_tpa=Q5bMBQEzomJIeVh-h0t2hJGG1cKFmWqJiFIY3iUQlOu-valm05oMe33G4m80u9bBJ7daTml24ON3UWPD&oh=00_AflKpLIblKarqmLui4CbxkSpZHEzxaEjvo8lS1QnMk12Cg&oe=694AAA36"
            }
        },
        "description": `Ở Việt Nam giờ muốn có quốc tịch Mỹ dễ quá.
Dân Nam kỳ chánh gốc thì phải nói và bảo vệ tiếng Nam kỳ 👉 Mài dân Cali (tao dân Oslo, bên Châu Âu nha nha😒).
Lương thì thấp mà đè đầu dân phạt xe gấp mấy lần tiền lương 👉 Mài dân Cali
Sao xả lũ lên đầu dân vào lúc nửa đêm, nhân tai chứ thiên tai gì 👉 Mài dân Cali
Bắt mấy người giàu rồi tiền lừa gạt vô tay trùm cuối là nhà nước, sao không trả lại cho nạn nhân 👉 Mài dân Cali
Cười ẻ với tụi bây🤣🤣🤣. Bộ tưởng muốn thành dân Cali dễ lắm hả. Ông Trump đang bán cái thẻ xanh 1 triệu đô kìa, tầm 26 tỷ chứ mấy.`,
        "files": [
            {
              "name": "asu.mp4",
              "type": "video",
              "url": "https://social-doors-post-dev.s3.ap-southeast-1.amazonaws.com/693bc8292fc8f26fdc3b9587/0436dd95-e5e7-4b52-be25-4eae515c2c47/%5BVnSharing%5D%20Orangestar%20ft.%20Amatsuki%20-%20Asu%20no%20Yozora%20Shoukaihan%20-%20Utaite%20vietsub%20-.mp4?response-content-disposition=inline&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Security-Token=IQoJb3JpZ2luX2VjECkaDmFwLXNvdXRoZWFzdC0xIkcwRQIgdklyR01wrb0FRFf9Yl6Au0NmIjcB8YbVbAsSJb6MN8kCIQCW9P1alMMiUAjKOcIToJwzVgewoT3D7ePxAi9NRs4hdyrjAwjy%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F8BEAAaDDcxMTM4NzExMzI4OSIMKd9mmTkC2pjZLVvDKrcDadtGFwgigdfehXq4F5huPGzahoNlWlCdjPH%2BOHncnA%2FaurgIHUkQZHOKD9jWDY%2F%2F0SlXtiepMrEIeUc8HstONLRPCwBTPiKnlpK6WDVuTstlhqA2vS2Cb%2B4taSE76BzFh3zay9JF37RnjCsgEW1KdsYNZK%2BlyoXKPDP9gshMtFuaV2RzvZrp6av5Oa9Z2XKNHeoBRXxurMphXz44206ozxr6%2Fsn39cOHPjWzrp8EftsZGpCIfoJqm7AYNi3%2FD0vLJfENoq6bKT0ymjOr7q4QQx5yOz4%2B0cOxzJeJx4NwY17cYHRFtyVlDOUWmxGRPqGYXX41y7BZ6TlQRA5t16%2F9QPoHPvyBwepVYzOIqvgP4lmaZv2Buc7FhbulZxA18nfPzPnlR8i6DAsK8w9idWUROkRawMs0W7cR%2BECRXeEBU48Q6HbWydYfa%2Bv115Srmj2V6Y%2FhDr4iIoiagGfuNa1%2FpspmS0RbqsBF2pzpaMTukU1GR7ShLLHe%2Fy7uShYXD8CJazviTeRpWbG5KU0eNDP6x1k%2BWPz%2FgzwM1ZQummb2XPjebZ8%2FETRprjA5DXqif8GhOeoWime7oDCD8qLKBjreAkIV4gcysMt0hARMmG7J9P5aIMYndC9oJhcbnNDf03SL2tkCUfcp%2B0OmnBUu6Cz5I5jQm7AJEvABc8Ux9Jp84K360xluE0l1fobD%2FY9gB5zGZg2A8d6esTvKsTqD1GYOOX4uW%2BSSnhZUXqP5cRvZM9kaUTI58yJsJchfCPU4x6Ds5BWpAYL9B5eSZ24Sr1BGjIi8hmsq6p8%2BJsGgoPFW1dsaLmxnzxSKy%2BWUZ5fEJ0nmEHdtrY5SVhtMITGbCkjqPuqlA0yepjDG7Br%2FbpjQWGhZ5HRGIJqgM2thBTwLBJiWcy6JTyw13Q6MGqc%2BnTCeKjMcMGiQz6yh%2BzVI67Sf0lQYuUYkbvdOaKVZJGAzSWYnq%2Bb0%2BFtS4dTDi4bfatU0CVAx33pq2mdTEWwW%2FdDxj2hmM2Tg9VCS638g%2Boj0XdOV9CRB%2BYzabPSiEK3c6wGk11Vm5WPFCuht7nXGl06r&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=ASIA2LIPZ45E5QPU45ZM%2F20251222%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20251222T084950Z&X-Amz-Expires=7200&X-Amz-SignedHeaders=host&X-Amz-Signature=0460522a1d421bf1f990922cab14cbd47e06a41abfacf73ab274541f849ea501",
            }
        ],
        "isSchedule": false,        
        "uploadId": "c3bc289b-756a-4de9-9f5b-ada9f78f0440",
        "userId": "6944e8a1bc97501f95c0d431",
        "subtype": "video",
        "createdAt": "2025-12-19T12:49:44.404Z",
        "updatedAt": "2025-12-19T12:49:44.404Z",
    }, {
      "id": "694549e86859411a13614032",
      "type": "post",
      "connectors": {
          "6944e8d0bc97501f95c0d437": {
              "status": "done",
              "platformId": "842384928966975",
              "subtype": "facebook",
              "platformPostId": "842384928966975_122110139937131649",
              "name": "Social door for test2",
              "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/592100491_122105885877131649_5385978603218506436_n.jpg?stp=c0.572.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=107&ccb=1-7&_nc_sid=f907e8&_nc_ohc=vspuJWko-YIQ7kNvwHpEPc9&_nc_oc=Adnz_GRHopsCzMAQf4TVhvkDZ23a1AoWwlckDON5HY4k_uw8YeeVqCz4eUsyjeFQoMdsGE1rDdjjVSZMh-I0SwsZ&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=Rq8RnkGcapoIuACtlIvqVg&_nc_tpa=Q5bMBQELev_O0IlyGDAyr3gP0snCKYqi4OEjOnHfH_GoqIHTl3GpMLsrY7yGNPYVjvTgR6MUX32qiZaD&oh=00_AfmTQ3bGRQY6xiyxxDxOlHDnD8sZcS6400ex9A8TixYAjw&oe=694AB898"
          },
          "6944e8d0bc97501f95c0d436": {
              "status": "done",
              "platformId": "899895373206208",
              "subtype": "facebook",
              "platformPostId": "899895373206208_122108701467144507",
              "name": "Social door for test",
              "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/587935594_122146135256699113_8764859478070413724_n.jpg?stp=c0.73.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=100&ccb=1-7&_nc_sid=f907e8&_nc_ohc=Ah4AfF3-GiEQ7kNvwE-wdOz&_nc_oc=AdkOgGGn3QJTucN7Zf9rdTOcQUnhfLyBFi6gXAq6yw6ECZwlA5LyTV4TbvLS7K85LsnAPwsLMPMZ2VeOKF7dgFVY&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=WFlW7p96z0YXP-Ud-XCX1g&_nc_tpa=Q5bMBQEzomJIeVh-h0t2hJGG1cKFmWqJiFIY3iUQlOu-valm05oMe33G4m80u9bBJ7daTml24ON3UWPD&oh=00_AflKpLIblKarqmLui4CbxkSpZHEzxaEjvo8lS1QnMk12Cg&oe=694AAA36"
          }
      },
      "description": `Ở Việt Nam giờ muốn có quốc tịch Mỹ dễ quá.
Dân Nam kỳ chánh gốc thì phải nói và bảo vệ tiếng Nam kỳ 👉 Mài dân Cali (tao dân Oslo, bên Châu Âu nha nha😒).
Lương thì thấp mà đè đầu dân phạt xe gấp mấy lần tiền lương 👉 Mài dân Cali
Sao xả lũ lên đầu dân vào lúc nửa đêm, nhân tai chứ thiên tai gì 👉 Mài dân Cali
Bắt mấy người giàu rồi tiền lừa gạt vô tay trùm cuối là nhà nước, sao không trả lại cho nạn nhân 👉 Mài dân Cali
Cười ẻ với tụi bây🤣🤣🤣. Bộ tưởng muốn thành dân Cali dễ lắm hả. Ông Trump đang bán cái thẻ xanh 1 triệu đô kìa, tầm 26 tỷ chứ mấy.`,
      "files": [
          {
            "name": "asu.mp4",
            "type": "video",
            "url": "https://social-doors-post-dev.s3.ap-southeast-1.amazonaws.com/693bc8292fc8f26fdc3b9587/0436dd95-e5e7-4b52-be25-4eae515c2c47/%5BVnSharing%5D%20Orangestar%20ft.%20Amatsuki%20-%20Asu%20no%20Yozora%20Shoukaihan%20-%20Utaite%20vietsub%20-.mp4?response-content-disposition=inline&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Security-Token=IQoJb3JpZ2luX2VjECkaDmFwLXNvdXRoZWFzdC0xIkcwRQIgdklyR01wrb0FRFf9Yl6Au0NmIjcB8YbVbAsSJb6MN8kCIQCW9P1alMMiUAjKOcIToJwzVgewoT3D7ePxAi9NRs4hdyrjAwjy%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F8BEAAaDDcxMTM4NzExMzI4OSIMKd9mmTkC2pjZLVvDKrcDadtGFwgigdfehXq4F5huPGzahoNlWlCdjPH%2BOHncnA%2FaurgIHUkQZHOKD9jWDY%2F%2F0SlXtiepMrEIeUc8HstONLRPCwBTPiKnlpK6WDVuTstlhqA2vS2Cb%2B4taSE76BzFh3zay9JF37RnjCsgEW1KdsYNZK%2BlyoXKPDP9gshMtFuaV2RzvZrp6av5Oa9Z2XKNHeoBRXxurMphXz44206ozxr6%2Fsn39cOHPjWzrp8EftsZGpCIfoJqm7AYNi3%2FD0vLJfENoq6bKT0ymjOr7q4QQx5yOz4%2B0cOxzJeJx4NwY17cYHRFtyVlDOUWmxGRPqGYXX41y7BZ6TlQRA5t16%2F9QPoHPvyBwepVYzOIqvgP4lmaZv2Buc7FhbulZxA18nfPzPnlR8i6DAsK8w9idWUROkRawMs0W7cR%2BECRXeEBU48Q6HbWydYfa%2Bv115Srmj2V6Y%2FhDr4iIoiagGfuNa1%2FpspmS0RbqsBF2pzpaMTukU1GR7ShLLHe%2Fy7uShYXD8CJazviTeRpWbG5KU0eNDP6x1k%2BWPz%2FgzwM1ZQummb2XPjebZ8%2FETRprjA5DXqif8GhOeoWime7oDCD8qLKBjreAkIV4gcysMt0hARMmG7J9P5aIMYndC9oJhcbnNDf03SL2tkCUfcp%2B0OmnBUu6Cz5I5jQm7AJEvABc8Ux9Jp84K360xluE0l1fobD%2FY9gB5zGZg2A8d6esTvKsTqD1GYOOX4uW%2BSSnhZUXqP5cRvZM9kaUTI58yJsJchfCPU4x6Ds5BWpAYL9B5eSZ24Sr1BGjIi8hmsq6p8%2BJsGgoPFW1dsaLmxnzxSKy%2BWUZ5fEJ0nmEHdtrY5SVhtMITGbCkjqPuqlA0yepjDG7Br%2FbpjQWGhZ5HRGIJqgM2thBTwLBJiWcy6JTyw13Q6MGqc%2BnTCeKjMcMGiQz6yh%2BzVI67Sf0lQYuUYkbvdOaKVZJGAzSWYnq%2Bb0%2BFtS4dTDi4bfatU0CVAx33pq2mdTEWwW%2FdDxj2hmM2Tg9VCS638g%2Boj0XdOV9CRB%2BYzabPSiEK3c6wGk11Vm5WPFCuht7nXGl06r&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=ASIA2LIPZ45E5QPU45ZM%2F20251222%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20251222T084950Z&X-Amz-Expires=7200&X-Amz-SignedHeaders=host&X-Amz-Signature=0460522a1d421bf1f990922cab14cbd47e06a41abfacf73ab274541f849ea501",
          }
      ],
      "isSchedule": false,        
      "uploadId": "c3bc289b-756a-4de9-9f5b-ada9f78f0440",
      "userId": "6944e8a1bc97501f95c0d431",
      "subtype": "video",
      "createdAt": "2025-12-19T12:49:44.404Z",
      "updatedAt": "2025-12-19T12:49:44.404Z",
  }, {
    "id": "694549e86859411a13614032",
    "type": "post",
    "connectors": {
        "6944e8d0bc97501f95c0d437": {
            "status": "done",
            "platformId": "842384928966975",
            "subtype": "facebook",
            "platformPostId": "842384928966975_122110139937131649",
            "name": "Social door for test2",
            "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/592100491_122105885877131649_5385978603218506436_n.jpg?stp=c0.572.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=107&ccb=1-7&_nc_sid=f907e8&_nc_ohc=vspuJWko-YIQ7kNvwHpEPc9&_nc_oc=Adnz_GRHopsCzMAQf4TVhvkDZ23a1AoWwlckDON5HY4k_uw8YeeVqCz4eUsyjeFQoMdsGE1rDdjjVSZMh-I0SwsZ&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=Rq8RnkGcapoIuACtlIvqVg&_nc_tpa=Q5bMBQELev_O0IlyGDAyr3gP0snCKYqi4OEjOnHfH_GoqIHTl3GpMLsrY7yGNPYVjvTgR6MUX32qiZaD&oh=00_AfmTQ3bGRQY6xiyxxDxOlHDnD8sZcS6400ex9A8TixYAjw&oe=694AB898"
        },
        "6944e8d0bc97501f95c0d436": {
            "status": "done",
            "platformId": "899895373206208",
            "subtype": "facebook",
            "platformPostId": "899895373206208_122108701467144507",
            "name": "Social door for test",
            "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/587935594_122146135256699113_8764859478070413724_n.jpg?stp=c0.73.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=100&ccb=1-7&_nc_sid=f907e8&_nc_ohc=Ah4AfF3-GiEQ7kNvwE-wdOz&_nc_oc=AdkOgGGn3QJTucN7Zf9rdTOcQUnhfLyBFi6gXAq6yw6ECZwlA5LyTV4TbvLS7K85LsnAPwsLMPMZ2VeOKF7dgFVY&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=WFlW7p96z0YXP-Ud-XCX1g&_nc_tpa=Q5bMBQEzomJIeVh-h0t2hJGG1cKFmWqJiFIY3iUQlOu-valm05oMe33G4m80u9bBJ7daTml24ON3UWPD&oh=00_AflKpLIblKarqmLui4CbxkSpZHEzxaEjvo8lS1QnMk12Cg&oe=694AAA36"
        }
    },
    "description": `Ở Việt Nam giờ muốn có quốc tịch Mỹ dễ quá.
Dân Nam kỳ chánh gốc thì phải nói và bảo vệ tiếng Nam kỳ 👉 Mài dân Cali (tao dân Oslo, bên Châu Âu nha nha😒).
Lương thì thấp mà đè đầu dân phạt xe gấp mấy lần tiền lương 👉 Mài dân Cali
Sao xả lũ lên đầu dân vào lúc nửa đêm, nhân tai chứ thiên tai gì 👉 Mài dân Cali
Bắt mấy người giàu rồi tiền lừa gạt vô tay trùm cuối là nhà nước, sao không trả lại cho nạn nhân 👉 Mài dân Cali
Cười ẻ với tụi bây🤣🤣🤣. Bộ tưởng muốn thành dân Cali dễ lắm hả. Ông Trump đang bán cái thẻ xanh 1 triệu đô kìa, tầm 26 tỷ chứ mấy.`,
    "files": [
        {
          "name": "asu.mp4",
          "type": "video",
          "url": "https://social-doors-post-dev.s3.ap-southeast-1.amazonaws.com/693bc8292fc8f26fdc3b9587/0436dd95-e5e7-4b52-be25-4eae515c2c47/%5BVnSharing%5D%20Orangestar%20ft.%20Amatsuki%20-%20Asu%20no%20Yozora%20Shoukaihan%20-%20Utaite%20vietsub%20-.mp4?response-content-disposition=inline&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Security-Token=IQoJb3JpZ2luX2VjECkaDmFwLXNvdXRoZWFzdC0xIkcwRQIgdklyR01wrb0FRFf9Yl6Au0NmIjcB8YbVbAsSJb6MN8kCIQCW9P1alMMiUAjKOcIToJwzVgewoT3D7ePxAi9NRs4hdyrjAwjy%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F8BEAAaDDcxMTM4NzExMzI4OSIMKd9mmTkC2pjZLVvDKrcDadtGFwgigdfehXq4F5huPGzahoNlWlCdjPH%2BOHncnA%2FaurgIHUkQZHOKD9jWDY%2F%2F0SlXtiepMrEIeUc8HstONLRPCwBTPiKnlpK6WDVuTstlhqA2vS2Cb%2B4taSE76BzFh3zay9JF37RnjCsgEW1KdsYNZK%2BlyoXKPDP9gshMtFuaV2RzvZrp6av5Oa9Z2XKNHeoBRXxurMphXz44206ozxr6%2Fsn39cOHPjWzrp8EftsZGpCIfoJqm7AYNi3%2FD0vLJfENoq6bKT0ymjOr7q4QQx5yOz4%2B0cOxzJeJx4NwY17cYHRFtyVlDOUWmxGRPqGYXX41y7BZ6TlQRA5t16%2F9QPoHPvyBwepVYzOIqvgP4lmaZv2Buc7FhbulZxA18nfPzPnlR8i6DAsK8w9idWUROkRawMs0W7cR%2BECRXeEBU48Q6HbWydYfa%2Bv115Srmj2V6Y%2FhDr4iIoiagGfuNa1%2FpspmS0RbqsBF2pzpaMTukU1GR7ShLLHe%2Fy7uShYXD8CJazviTeRpWbG5KU0eNDP6x1k%2BWPz%2FgzwM1ZQummb2XPjebZ8%2FETRprjA5DXqif8GhOeoWime7oDCD8qLKBjreAkIV4gcysMt0hARMmG7J9P5aIMYndC9oJhcbnNDf03SL2tkCUfcp%2B0OmnBUu6Cz5I5jQm7AJEvABc8Ux9Jp84K360xluE0l1fobD%2FY9gB5zGZg2A8d6esTvKsTqD1GYOOX4uW%2BSSnhZUXqP5cRvZM9kaUTI58yJsJchfCPU4x6Ds5BWpAYL9B5eSZ24Sr1BGjIi8hmsq6p8%2BJsGgoPFW1dsaLmxnzxSKy%2BWUZ5fEJ0nmEHdtrY5SVhtMITGbCkjqPuqlA0yepjDG7Br%2FbpjQWGhZ5HRGIJqgM2thBTwLBJiWcy6JTyw13Q6MGqc%2BnTCeKjMcMGiQz6yh%2BzVI67Sf0lQYuUYkbvdOaKVZJGAzSWYnq%2Bb0%2BFtS4dTDi4bfatU0CVAx33pq2mdTEWwW%2FdDxj2hmM2Tg9VCS638g%2Boj0XdOV9CRB%2BYzabPSiEK3c6wGk11Vm5WPFCuht7nXGl06r&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=ASIA2LIPZ45E5QPU45ZM%2F20251222%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20251222T084950Z&X-Amz-Expires=7200&X-Amz-SignedHeaders=host&X-Amz-Signature=0460522a1d421bf1f990922cab14cbd47e06a41abfacf73ab274541f849ea501",
        }
    ],
    "isSchedule": false,        
    "uploadId": "c3bc289b-756a-4de9-9f5b-ada9f78f0440",
    "userId": "6944e8a1bc97501f95c0d431",
    "subtype": "video",
    "createdAt": "2025-12-19T12:49:44.404Z",
    "updatedAt": "2025-12-19T12:49:44.404Z",
}, {
  "id": "694549e86859411a13614032",
  "type": "post",
  "connectors": {
      "6944e8d0bc97501f95c0d437": {
          "status": "done",
          "platformId": "842384928966975",
          "subtype": "facebook",
          "platformPostId": "842384928966975_122110139937131649",
          "name": "Social door for test2",
          "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/592100491_122105885877131649_5385978603218506436_n.jpg?stp=c0.572.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=107&ccb=1-7&_nc_sid=f907e8&_nc_ohc=vspuJWko-YIQ7kNvwHpEPc9&_nc_oc=Adnz_GRHopsCzMAQf4TVhvkDZ23a1AoWwlckDON5HY4k_uw8YeeVqCz4eUsyjeFQoMdsGE1rDdjjVSZMh-I0SwsZ&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=Rq8RnkGcapoIuACtlIvqVg&_nc_tpa=Q5bMBQELev_O0IlyGDAyr3gP0snCKYqi4OEjOnHfH_GoqIHTl3GpMLsrY7yGNPYVjvTgR6MUX32qiZaD&oh=00_AfmTQ3bGRQY6xiyxxDxOlHDnD8sZcS6400ex9A8TixYAjw&oe=694AB898"
      },
      "6944e8d0bc97501f95c0d436": {
          "status": "done",
          "platformId": "899895373206208",
          "subtype": "facebook",
          "platformPostId": "899895373206208_122108701467144507",
          "name": "Social door for test",
          "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/587935594_122146135256699113_8764859478070413724_n.jpg?stp=c0.73.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=100&ccb=1-7&_nc_sid=f907e8&_nc_ohc=Ah4AfF3-GiEQ7kNvwE-wdOz&_nc_oc=AdkOgGGn3QJTucN7Zf9rdTOcQUnhfLyBFi6gXAq6yw6ECZwlA5LyTV4TbvLS7K85LsnAPwsLMPMZ2VeOKF7dgFVY&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=WFlW7p96z0YXP-Ud-XCX1g&_nc_tpa=Q5bMBQEzomJIeVh-h0t2hJGG1cKFmWqJiFIY3iUQlOu-valm05oMe33G4m80u9bBJ7daTml24ON3UWPD&oh=00_AflKpLIblKarqmLui4CbxkSpZHEzxaEjvo8lS1QnMk12Cg&oe=694AAA36"
      }
  },
  "description": `Ở Việt Nam giờ muốn có quốc tịch Mỹ dễ quá.
Dân Nam kỳ chánh gốc thì phải nói và bảo vệ tiếng Nam kỳ 👉 Mài dân Cali (tao dân Oslo, bên Châu Âu nha nha😒).
Lương thì thấp mà đè đầu dân phạt xe gấp mấy lần tiền lương 👉 Mài dân Cali
Sao xả lũ lên đầu dân vào lúc nửa đêm, nhân tai chứ thiên tai gì 👉 Mài dân Cali
Bắt mấy người giàu rồi tiền lừa gạt vô tay trùm cuối là nhà nước, sao không trả lại cho nạn nhân 👉 Mài dân Cali
Cười ẻ với tụi bây🤣🤣🤣. Bộ tưởng muốn thành dân Cali dễ lắm hả. Ông Trump đang bán cái thẻ xanh 1 triệu đô kìa, tầm 26 tỷ chứ mấy.`,
  "files": [
      {
        "name": "asu.mp4",
        "type": "video",
        "url": "https://social-doors-post-dev.s3.ap-southeast-1.amazonaws.com/693bc8292fc8f26fdc3b9587/0436dd95-e5e7-4b52-be25-4eae515c2c47/%5BVnSharing%5D%20Orangestar%20ft.%20Amatsuki%20-%20Asu%20no%20Yozora%20Shoukaihan%20-%20Utaite%20vietsub%20-.mp4?response-content-disposition=inline&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Security-Token=IQoJb3JpZ2luX2VjECkaDmFwLXNvdXRoZWFzdC0xIkcwRQIgdklyR01wrb0FRFf9Yl6Au0NmIjcB8YbVbAsSJb6MN8kCIQCW9P1alMMiUAjKOcIToJwzVgewoT3D7ePxAi9NRs4hdyrjAwjy%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F8BEAAaDDcxMTM4NzExMzI4OSIMKd9mmTkC2pjZLVvDKrcDadtGFwgigdfehXq4F5huPGzahoNlWlCdjPH%2BOHncnA%2FaurgIHUkQZHOKD9jWDY%2F%2F0SlXtiepMrEIeUc8HstONLRPCwBTPiKnlpK6WDVuTstlhqA2vS2Cb%2B4taSE76BzFh3zay9JF37RnjCsgEW1KdsYNZK%2BlyoXKPDP9gshMtFuaV2RzvZrp6av5Oa9Z2XKNHeoBRXxurMphXz44206ozxr6%2Fsn39cOHPjWzrp8EftsZGpCIfoJqm7AYNi3%2FD0vLJfENoq6bKT0ymjOr7q4QQx5yOz4%2B0cOxzJeJx4NwY17cYHRFtyVlDOUWmxGRPqGYXX41y7BZ6TlQRA5t16%2F9QPoHPvyBwepVYzOIqvgP4lmaZv2Buc7FhbulZxA18nfPzPnlR8i6DAsK8w9idWUROkRawMs0W7cR%2BECRXeEBU48Q6HbWydYfa%2Bv115Srmj2V6Y%2FhDr4iIoiagGfuNa1%2FpspmS0RbqsBF2pzpaMTukU1GR7ShLLHe%2Fy7uShYXD8CJazviTeRpWbG5KU0eNDP6x1k%2BWPz%2FgzwM1ZQummb2XPjebZ8%2FETRprjA5DXqif8GhOeoWime7oDCD8qLKBjreAkIV4gcysMt0hARMmG7J9P5aIMYndC9oJhcbnNDf03SL2tkCUfcp%2B0OmnBUu6Cz5I5jQm7AJEvABc8Ux9Jp84K360xluE0l1fobD%2FY9gB5zGZg2A8d6esTvKsTqD1GYOOX4uW%2BSSnhZUXqP5cRvZM9kaUTI58yJsJchfCPU4x6Ds5BWpAYL9B5eSZ24Sr1BGjIi8hmsq6p8%2BJsGgoPFW1dsaLmxnzxSKy%2BWUZ5fEJ0nmEHdtrY5SVhtMITGbCkjqPuqlA0yepjDG7Br%2FbpjQWGhZ5HRGIJqgM2thBTwLBJiWcy6JTyw13Q6MGqc%2BnTCeKjMcMGiQz6yh%2BzVI67Sf0lQYuUYkbvdOaKVZJGAzSWYnq%2Bb0%2BFtS4dTDi4bfatU0CVAx33pq2mdTEWwW%2FdDxj2hmM2Tg9VCS638g%2Boj0XdOV9CRB%2BYzabPSiEK3c6wGk11Vm5WPFCuht7nXGl06r&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=ASIA2LIPZ45E5QPU45ZM%2F20251222%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20251222T084950Z&X-Amz-Expires=7200&X-Amz-SignedHeaders=host&X-Amz-Signature=0460522a1d421bf1f990922cab14cbd47e06a41abfacf73ab274541f849ea501",
      }
  ],
  "isSchedule": false,        
  "uploadId": "c3bc289b-756a-4de9-9f5b-ada9f78f0440",
  "userId": "6944e8a1bc97501f95c0d431",
  "subtype": "video",
  "createdAt": "2025-12-19T12:49:44.404Z",
  "updatedAt": "2025-12-19T12:49:44.404Z",
}, {
  "id": "694549e86859411a13614032",
  "type": "post",
  "connectors": {
      "6944e8d0bc97501f95c0d437": {
          "status": "done",
          "platformId": "842384928966975",
          "subtype": "facebook",
          "platformPostId": "842384928966975_122110139937131649",
          "name": "Social door for test2",
          "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/592100491_122105885877131649_5385978603218506436_n.jpg?stp=c0.572.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=107&ccb=1-7&_nc_sid=f907e8&_nc_ohc=vspuJWko-YIQ7kNvwHpEPc9&_nc_oc=Adnz_GRHopsCzMAQf4TVhvkDZ23a1AoWwlckDON5HY4k_uw8YeeVqCz4eUsyjeFQoMdsGE1rDdjjVSZMh-I0SwsZ&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=Rq8RnkGcapoIuACtlIvqVg&_nc_tpa=Q5bMBQELev_O0IlyGDAyr3gP0snCKYqi4OEjOnHfH_GoqIHTl3GpMLsrY7yGNPYVjvTgR6MUX32qiZaD&oh=00_AfmTQ3bGRQY6xiyxxDxOlHDnD8sZcS6400ex9A8TixYAjw&oe=694AB898"
      },
      "6944e8d0bc97501f95c0d436": {
          "status": "done",
          "platformId": "899895373206208",
          "subtype": "facebook",
          "platformPostId": "899895373206208_122108701467144507",
          "name": "Social door for test",
          "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/587935594_122146135256699113_8764859478070413724_n.jpg?stp=c0.73.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=100&ccb=1-7&_nc_sid=f907e8&_nc_ohc=Ah4AfF3-GiEQ7kNvwE-wdOz&_nc_oc=AdkOgGGn3QJTucN7Zf9rdTOcQUnhfLyBFi6gXAq6yw6ECZwlA5LyTV4TbvLS7K85LsnAPwsLMPMZ2VeOKF7dgFVY&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=WFlW7p96z0YXP-Ud-XCX1g&_nc_tpa=Q5bMBQEzomJIeVh-h0t2hJGG1cKFmWqJiFIY3iUQlOu-valm05oMe33G4m80u9bBJ7daTml24ON3UWPD&oh=00_AflKpLIblKarqmLui4CbxkSpZHEzxaEjvo8lS1QnMk12Cg&oe=694AAA36"
      }
  },
  "description": `Ở Việt Nam giờ muốn có quốc tịch Mỹ dễ quá.
Dân Nam kỳ chánh gốc thì phải nói và bảo vệ tiếng Nam kỳ 👉 Mài dân Cali (tao dân Oslo, bên Châu Âu nha nha😒).
Lương thì thấp mà đè đầu dân phạt xe gấp mấy lần tiền lương 👉 Mài dân Cali
Sao xả lũ lên đầu dân vào lúc nửa đêm, nhân tai chứ thiên tai gì 👉 Mài dân Cali
Bắt mấy người giàu rồi tiền lừa gạt vô tay trùm cuối là nhà nước, sao không trả lại cho nạn nhân 👉 Mài dân Cali
Cười ẻ với tụi bây🤣🤣🤣. Bộ tưởng muốn thành dân Cali dễ lắm hả. Ông Trump đang bán cái thẻ xanh 1 triệu đô kìa, tầm 26 tỷ chứ mấy.`,
  "files": [
      {
        "name": "asu.mp4",
        "type": "video",
        "url": "https://social-doors-post-dev.s3.ap-southeast-1.amazonaws.com/693bc8292fc8f26fdc3b9587/0436dd95-e5e7-4b52-be25-4eae515c2c47/%5BVnSharing%5D%20Orangestar%20ft.%20Amatsuki%20-%20Asu%20no%20Yozora%20Shoukaihan%20-%20Utaite%20vietsub%20-.mp4?response-content-disposition=inline&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Security-Token=IQoJb3JpZ2luX2VjECkaDmFwLXNvdXRoZWFzdC0xIkcwRQIgdklyR01wrb0FRFf9Yl6Au0NmIjcB8YbVbAsSJb6MN8kCIQCW9P1alMMiUAjKOcIToJwzVgewoT3D7ePxAi9NRs4hdyrjAwjy%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F8BEAAaDDcxMTM4NzExMzI4OSIMKd9mmTkC2pjZLVvDKrcDadtGFwgigdfehXq4F5huPGzahoNlWlCdjPH%2BOHncnA%2FaurgIHUkQZHOKD9jWDY%2F%2F0SlXtiepMrEIeUc8HstONLRPCwBTPiKnlpK6WDVuTstlhqA2vS2Cb%2B4taSE76BzFh3zay9JF37RnjCsgEW1KdsYNZK%2BlyoXKPDP9gshMtFuaV2RzvZrp6av5Oa9Z2XKNHeoBRXxurMphXz44206ozxr6%2Fsn39cOHPjWzrp8EftsZGpCIfoJqm7AYNi3%2FD0vLJfENoq6bKT0ymjOr7q4QQx5yOz4%2B0cOxzJeJx4NwY17cYHRFtyVlDOUWmxGRPqGYXX41y7BZ6TlQRA5t16%2F9QPoHPvyBwepVYzOIqvgP4lmaZv2Buc7FhbulZxA18nfPzPnlR8i6DAsK8w9idWUROkRawMs0W7cR%2BECRXeEBU48Q6HbWydYfa%2Bv115Srmj2V6Y%2FhDr4iIoiagGfuNa1%2FpspmS0RbqsBF2pzpaMTukU1GR7ShLLHe%2Fy7uShYXD8CJazviTeRpWbG5KU0eNDP6x1k%2BWPz%2FgzwM1ZQummb2XPjebZ8%2FETRprjA5DXqif8GhOeoWime7oDCD8qLKBjreAkIV4gcysMt0hARMmG7J9P5aIMYndC9oJhcbnNDf03SL2tkCUfcp%2B0OmnBUu6Cz5I5jQm7AJEvABc8Ux9Jp84K360xluE0l1fobD%2FY9gB5zGZg2A8d6esTvKsTqD1GYOOX4uW%2BSSnhZUXqP5cRvZM9kaUTI58yJsJchfCPU4x6Ds5BWpAYL9B5eSZ24Sr1BGjIi8hmsq6p8%2BJsGgoPFW1dsaLmxnzxSKy%2BWUZ5fEJ0nmEHdtrY5SVhtMITGbCkjqPuqlA0yepjDG7Br%2FbpjQWGhZ5HRGIJqgM2thBTwLBJiWcy6JTyw13Q6MGqc%2BnTCeKjMcMGiQz6yh%2BzVI67Sf0lQYuUYkbvdOaKVZJGAzSWYnq%2Bb0%2BFtS4dTDi4bfatU0CVAx33pq2mdTEWwW%2FdDxj2hmM2Tg9VCS638g%2Boj0XdOV9CRB%2BYzabPSiEK3c6wGk11Vm5WPFCuht7nXGl06r&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=ASIA2LIPZ45E5QPU45ZM%2F20251222%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20251222T084950Z&X-Amz-Expires=7200&X-Amz-SignedHeaders=host&X-Amz-Signature=0460522a1d421bf1f990922cab14cbd47e06a41abfacf73ab274541f849ea501",
      }
  ],
  "isSchedule": false,        
  "uploadId": "c3bc289b-756a-4de9-9f5b-ada9f78f0440",
  "userId": "6944e8a1bc97501f95c0d431",
  "subtype": "video",
  "createdAt": "2025-12-19T12:49:44.404Z",
  "updatedAt": "2025-12-19T12:49:44.404Z",
}, {
  "id": "694549e86859411a13614032",
  "type": "post",
  "connectors": {
      "6944e8d0bc97501f95c0d437": {
          "status": "done",
          "platformId": "842384928966975",
          "subtype": "facebook",
          "platformPostId": "842384928966975_122110139937131649",
          "name": "Social door for test2",
          "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/592100491_122105885877131649_5385978603218506436_n.jpg?stp=c0.572.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=107&ccb=1-7&_nc_sid=f907e8&_nc_ohc=vspuJWko-YIQ7kNvwHpEPc9&_nc_oc=Adnz_GRHopsCzMAQf4TVhvkDZ23a1AoWwlckDON5HY4k_uw8YeeVqCz4eUsyjeFQoMdsGE1rDdjjVSZMh-I0SwsZ&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=Rq8RnkGcapoIuACtlIvqVg&_nc_tpa=Q5bMBQELev_O0IlyGDAyr3gP0snCKYqi4OEjOnHfH_GoqIHTl3GpMLsrY7yGNPYVjvTgR6MUX32qiZaD&oh=00_AfmTQ3bGRQY6xiyxxDxOlHDnD8sZcS6400ex9A8TixYAjw&oe=694AB898"
      },
      "6944e8d0bc97501f95c0d436": {
          "status": "done",
          "platformId": "899895373206208",
          "subtype": "facebook",
          "platformPostId": "899895373206208_122108701467144507",
          "name": "Social door for test",
          "avatar": "https://scontent.fdad3-6.fna.fbcdn.net/v/t39.30808-1/587935594_122146135256699113_8764859478070413724_n.jpg?stp=c0.73.736.736a_cp0_dst-jpg_s50x50_tt6&_nc_cat=100&ccb=1-7&_nc_sid=f907e8&_nc_ohc=Ah4AfF3-GiEQ7kNvwE-wdOz&_nc_oc=AdkOgGGn3QJTucN7Zf9rdTOcQUnhfLyBFi6gXAq6yw6ECZwlA5LyTV4TbvLS7K85LsnAPwsLMPMZ2VeOKF7dgFVY&_nc_zt=24&_nc_ht=scontent.fdad3-6.fna&edm=AOf6bZoEAAAA&_nc_gid=WFlW7p96z0YXP-Ud-XCX1g&_nc_tpa=Q5bMBQEzomJIeVh-h0t2hJGG1cKFmWqJiFIY3iUQlOu-valm05oMe33G4m80u9bBJ7daTml24ON3UWPD&oh=00_AflKpLIblKarqmLui4CbxkSpZHEzxaEjvo8lS1QnMk12Cg&oe=694AAA36"
      }
  },
  "description": `Ở Việt Nam giờ muốn có quốc tịch Mỹ dễ quá.
Dân Nam kỳ chánh gốc thì phải nói và bảo vệ tiếng Nam kỳ 👉 Mài dân Cali (tao dân Oslo, bên Châu Âu nha nha😒).
Lương thì thấp mà đè đầu dân phạt xe gấp mấy lần tiền lương 👉 Mài dân Cali
Sao xả lũ lên đầu dân vào lúc nửa đêm, nhân tai chứ thiên tai gì 👉 Mài dân Cali
Bắt mấy người giàu rồi tiền lừa gạt vô tay trùm cuối là nhà nước, sao không trả lại cho nạn nhân 👉 Mài dân Cali
Cười ẻ với tụi bây🤣🤣🤣. Bộ tưởng muốn thành dân Cali dễ lắm hả. Ông Trump đang bán cái thẻ xanh 1 triệu đô kìa, tầm 26 tỷ chứ mấy.`,
  "files": [
      {
        "name": "asu.mp4",
        "type": "video",
        "url": "https://social-doors-post-dev.s3.ap-southeast-1.amazonaws.com/693bc8292fc8f26fdc3b9587/0436dd95-e5e7-4b52-be25-4eae515c2c47/%5BVnSharing%5D%20Orangestar%20ft.%20Amatsuki%20-%20Asu%20no%20Yozora%20Shoukaihan%20-%20Utaite%20vietsub%20-.mp4?response-content-disposition=inline&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Security-Token=IQoJb3JpZ2luX2VjECkaDmFwLXNvdXRoZWFzdC0xIkcwRQIgdklyR01wrb0FRFf9Yl6Au0NmIjcB8YbVbAsSJb6MN8kCIQCW9P1alMMiUAjKOcIToJwzVgewoT3D7ePxAi9NRs4hdyrjAwjy%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F8BEAAaDDcxMTM4NzExMzI4OSIMKd9mmTkC2pjZLVvDKrcDadtGFwgigdfehXq4F5huPGzahoNlWlCdjPH%2BOHncnA%2FaurgIHUkQZHOKD9jWDY%2F%2F0SlXtiepMrEIeUc8HstONLRPCwBTPiKnlpK6WDVuTstlhqA2vS2Cb%2B4taSE76BzFh3zay9JF37RnjCsgEW1KdsYNZK%2BlyoXKPDP9gshMtFuaV2RzvZrp6av5Oa9Z2XKNHeoBRXxurMphXz44206ozxr6%2Fsn39cOHPjWzrp8EftsZGpCIfoJqm7AYNi3%2FD0vLJfENoq6bKT0ymjOr7q4QQx5yOz4%2B0cOxzJeJx4NwY17cYHRFtyVlDOUWmxGRPqGYXX41y7BZ6TlQRA5t16%2F9QPoHPvyBwepVYzOIqvgP4lmaZv2Buc7FhbulZxA18nfPzPnlR8i6DAsK8w9idWUROkRawMs0W7cR%2BECRXeEBU48Q6HbWydYfa%2Bv115Srmj2V6Y%2FhDr4iIoiagGfuNa1%2FpspmS0RbqsBF2pzpaMTukU1GR7ShLLHe%2Fy7uShYXD8CJazviTeRpWbG5KU0eNDP6x1k%2BWPz%2FgzwM1ZQummb2XPjebZ8%2FETRprjA5DXqif8GhOeoWime7oDCD8qLKBjreAkIV4gcysMt0hARMmG7J9P5aIMYndC9oJhcbnNDf03SL2tkCUfcp%2B0OmnBUu6Cz5I5jQm7AJEvABc8Ux9Jp84K360xluE0l1fobD%2FY9gB5zGZg2A8d6esTvKsTqD1GYOOX4uW%2BSSnhZUXqP5cRvZM9kaUTI58yJsJchfCPU4x6Ds5BWpAYL9B5eSZ24Sr1BGjIi8hmsq6p8%2BJsGgoPFW1dsaLmxnzxSKy%2BWUZ5fEJ0nmEHdtrY5SVhtMITGbCkjqPuqlA0yepjDG7Br%2FbpjQWGhZ5HRGIJqgM2thBTwLBJiWcy6JTyw13Q6MGqc%2BnTCeKjMcMGiQz6yh%2BzVI67Sf0lQYuUYkbvdOaKVZJGAzSWYnq%2Bb0%2BFtS4dTDi4bfatU0CVAx33pq2mdTEWwW%2FdDxj2hmM2Tg9VCS638g%2Boj0XdOV9CRB%2BYzabPSiEK3c6wGk11Vm5WPFCuht7nXGl06r&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=ASIA2LIPZ45E5QPU45ZM%2F20251222%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20251222T084950Z&X-Amz-Expires=7200&X-Amz-SignedHeaders=host&X-Amz-Signature=0460522a1d421bf1f990922cab14cbd47e06a41abfacf73ab274541f849ea501",
      }
  ],
  "isSchedule": false,        
  "uploadId": "c3bc289b-756a-4de9-9f5b-ada9f78f0440",
  "userId": "6944e8a1bc97501f95c0d431",
  "subtype": "video",
  "createdAt": "2025-12-19T12:49:44.404Z",
  "updatedAt": "2025-12-19T12:49:44.404Z",
}];
  

  return (
    <>

    <Flex gap='middle' wrap style={{
    // height: '100vh',
    overflowY: 'auto',
  }}>
      {
        posts.map((post) => (
          <PostCard post={post} key={post.id}/>
        ))
      }
    </Flex>
    <Row justify='end'>
      <Pagination
        total={posts.length}
        showTotal={(total) => `Total ${total} items`}
        defaultPageSize={20}
        defaultCurrent={1}
      />
    </Row>
    </>
  )
}
