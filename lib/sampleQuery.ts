/** A realistic business query exercising CTE, JOIN, WHERE, GROUP BY, HAVING, ORDER BY. */
export const SAMPLE_QUERY = `WITH quarterly_orders AS (
    SELECT
        o.customer_id,
        SUM(o.total_amount) AS revenue,
        COUNT(*)            AS order_count
    FROM orders o
    WHERE o.order_date >= '2024-01-01'
      AND o.order_date <  '2024-04-01'
      AND o.status = 'completed'
    GROUP BY o.customer_id
    HAVING SUM(o.total_amount) > 5000
       AND COUNT(*) >= 3
)
SELECT
    c.customer_name,
    c.region,
    q.revenue,
    q.order_count
FROM quarterly_orders q
JOIN customers c ON c.customer_id = q.customer_id
ORDER BY q.revenue DESC
LIMIT 25;`;
