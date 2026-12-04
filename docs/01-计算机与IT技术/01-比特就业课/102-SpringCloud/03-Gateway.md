# 03-Gateway
前面的内容只要开启了端口，**那么任何一个人都可以访问**，因此需要对它进行限制，**保证内部的安全性。**

但是这个每一个服务都需要写一套相关的校验代码，这个比较麻烦，所以 `Gateway` 这个技术就出现了，它采用了门面模式思想，在调用之前对参数等内容经行统一的处理
> 一般情况下，`Gateway` 是后端访问的唯一入口，因此只开发这个端口，其他端口不开放，就可以一定程度上保证了安全性

在此之前，先说明一点，由于 Spring Boot 4.xx 把配置的位置迁移过，导致原先的配置的是失效了，如果不清楚如何配置，可以去询问 AI 来解决

目前它配置的前缀为 
```YML
spring:
	cloud:
		gateway:
			server:
				webmvc:
					routes:  
					  - id: order-service  
					    uri: lb://order-service  
					    predicates:  
					      - Path=/order/**,/feign/**  
					      - After=2026-12-04T19:37:17.723333900+08:00[Asia/Shanghai]
						filters:
			              - AddRequestParameter=name, wunamor
```

- [Spring Cloud Gateway](https://docs.spring.io/spring-cloud-gateway/reference/spring-cloud-gateway-server-webmvc/gateway-request-predicates.html)
## Route Predicate Factories
这个是一个**路由配对**的工厂，当**全部都配对成功**的时候，才会把请求转发到对应的服务上

### Predicate
这个是一个接口，可以**把这个接口实现的对象看为一个条件**，当满足这个条件返回 `true`，否则返回 `false`

## Filter
请求的过滤器，可以实现添加请求参数，限流等功能

### 添加请求参数
使用 Addxxx=key, val 这样的形式，比如 `AddRequestParameter` 就是添加查询参数

详细的内容查看 [SpringCloud 官方文档](https://docs.spring.io/spring-cloud-gateway/reference/spring-cloud-gateway-server-webmvc/gateway-handler-filter-functions.html)

### 限流
限流是把流量限制在一定范围内，这样可以防止过高的请求导致的服务崩溃。

实现限流的方法有几种思想：

|  思想   |                          解释                           |                                  缺点                                   |
| :---: | :---------------------------------------------------: | :-------------------------------------------------------------------: |
| 固定窗口  |              固定一个时间段，要求这个时间段只能接收一定次数的请求               | 比如一分钟接收100次请求，那么在第 59 秒和第 60 秒分别接收到了 100 次请求，固定窗口是可以通过的，但是这可能会导致服务器崩溃 |
| 滑动窗口  |   对固定窗口的改良，**每个一小段时间就滑动一次**，而在一个比较大的时间段内只能接收一定次数的请求   |                  本质还是和固定窗口一样，如果滑动的时间为一分钟，那么就和固定窗口一样                   |
| 漏桶算法  |              在一定的时间内（一般为 1s）只能接收比较小次数的请求              |                    对于应激请求（请求次数波动较大）的情况下，无法发挥它的全部性能                    |
| 令牌桶算法 | 它是对漏桶算法的改良，每个一段时间内，就在桶里面放一定的令牌，如果**来了一个请求，那么就消耗一个令牌** |                                   -                                   |

而 `Gateway` 中就是使用令牌桶的思想
